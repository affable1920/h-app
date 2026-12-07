import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { FormProvider, useForm, type Resolver } from "react-hook-form";
import { AnimatePresence, motion } from "motion/react";
import type { APIError } from "@/types/http";
import { toast } from "sonner";
import { STEPS } from "./onboarding-steps/hierarchy";
import { Navigation } from "@/components/ui/Navigation";
import { DoctorOnboardingSchema, type DoctorOnboarding } from "@/schemas";
import { useNavigate } from "react-router-dom";
import { Stack } from "@/components/ui/Stack";
import useModalStore from "@/stores/modal-store";
import { useSignin, useSignup } from "@/hooks/use-auth";
import { doctorKeys } from "@/hooks/keys";

const VARIANTS = {
  center: {
    x: 0,
    opacity: 1,
  },
  exit(d: number) {
    return {
      x: d * -20,
      opacity: 0,
    };
  },
};

const FIELDS: Array<Array<keyof DoctorOnboarding>> = [
  ["profile", "name", "gender"] as const,
  [
    "degree",
    "medicalCollege",
    "graduationYear",
    "licenseNumber",
    "experience",
  ] as const,
  ["primarySpecialization", "secondaryFocusAreas", "bio"] as const,
  ["email", "password", "phone"] as const,
] as const;

export default function DrProfileSetup() {
  const navigate = useNavigate();

  const useCreateDoctor = useSignup(
    {
      route: "doctor",
      params: {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    },
    () => [doctorKeys.all],
  );

  const { mutateAsync: create, isPending } = useCreateDoctor();
  const { mutate: signin } = useSignin();

  const openModal = useModalStore((s) => s.openModal);

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const StepComponent = STEPS[step]!;

  const form = useForm<DoctorOnboarding>({
    resolver: zodResolver(DoctorOnboardingSchema) as Resolver<DoctorOnboarding>,
    defaultValues: {
      profile: null,
      secondaryFocusAreas: [],
      experience: 0,
    },
    reValidateMode: "onChange",
  });

  const goBack = useCallback(function () {
    setDirection("prev");
    setStep(function (p) {
      return p - 1;
    });
  }, []);

  const goForward = useCallback(
    async function () {
      const ok = !FIELDS[step] || (await form.trigger(FIELDS[step]));

      if (!ok) {
        return;
      }

      setDirection("next");
      setStep(function (p) {
        return p + 1;
      });
    },
    [form, step],
  );

  async function onSubmit(formData: DoctorOnboarding) {
    const fd = new FormData();

    for (const [key, val] of Object.entries(formData)) {
      if (Array.isArray(val)) {
        val.forEach(function (v) {
          fd.append(key, String(v));
        });
      } else if ((val as unknown) instanceof File) {
        fd.append(key, val as unknown as File);
      } else if (val != null) {
        fd.append(key, String(val));
      }
    }

    try {
      const response = await create(fd);

      if (typeof response.data === "string") {
        toast.info(response.data, {
          duration: 4000,
          dismissible: true,
          action: {
            label: "login",
            onClick: function () {
              signin(
                {
                  route: "patient",
                  data: {
                    email: formData.email,
                    password: formData.password,
                  },
                },
                {
                  onSuccess: function () {
                    navigate("/app/index/doctors");
                  },
                },
              );
            },
          },
        });
      }

      openModal("confirmation-modal", {
        tagline: "Complete your profile setup ..?",
        onResolve() {
          navigate("/app/workspace");
        },
        onReject() {
          navigate(".");
        },
        autoClose: true,
        timeout: 5000,
      });
    } catch (exc) {
      toast.message((exc as unknown as APIError).message);
    }
  }

  return (
    <section>
      <header className="mb-8 flex flex-col gap-2">
        <div
          className="uppercase flex items-center gap-2 bg-layout-raised text-xs w-fit p-2 py-1.5 
        shadow-sm shadow-black/30 rounded-sm"
        >
          <span className="inline-flex w-1.5 h-1.5 rounded-full bg-text-teritiary animate-pulse" />
          <h1 className="text-text-secondary">Doctor Onboarding</h1>
        </div>

        <Stack orientation="V" gap={2}>
          <h2
            className="text-lg text-text-normal capitalize
            font-semibold text-text-primary"
          >
            {StepComponent.title}
          </h2>
          <h2 className="text-md text-text-normal">{StepComponent.subtitle}</h2>
        </Stack>
      </header>

      <section>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormProvider {...form}>
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.article
                style={{
                  willChange: "contents",
                  height: "360px",
                  overflowY: "scroll",
                  scrollbarWidth: "none",
                }}
                key={step}
                custom={direction}
                variants={VARIANTS}
                initial={false}
                animate="animate"
                exit="exit"
                transition={{ duration: 0.15, ease: "easeInOut" }}
              >
                <StepComponent.Component />
              </motion.article>
            </AnimatePresence>
          </FormProvider>

          <Navigation
            isSubmitting={isPending}
            stepCount={STEPS.length}
            currentStep={step}
            showPillUi={true}
            onBack={goBack}
            onForward={goForward}
            labelSubmitBtn="Complete onboard."
          />
        </form>
      </section>
    </section>
  );
}
