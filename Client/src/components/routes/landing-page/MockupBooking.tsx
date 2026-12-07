import { useEffect } from "react";
import { PhoneOutgoing, CalendarFoldIcon, MousePointer2 } from "lucide-react";
import { motion, useAnimate, useInView } from "motion/react";
import Button from "@/components/lib/button/Button";

function MockupBooking() {
  const [scope, animate] = useAnimate<HTMLElement>();
  const inView = useInView(scope, { amount: 0.5, once: true });

  useEffect(
    function () {
      const root = scope.current;

      if (!inView || !root) {
        return;
      }

      const press = { scale: [1, 0.8, 1] }; // shrinks, then returns

      const controls = animate(
        [
          // 1. cursor moves to the Schedule button
          [
            "#cursor",
            { left: "90%", top: "75%" },
            { duration: 0.9, ease: "easeInOut" },
          ],
          // 2. click
          ["#cursor", press, { duration: 0.2 }],
          // 3. modal opens, then the Book button appears
          [
            "#modalInline",
            { scale: 1, opacity: 1 },
            { duration: 0.25, at: "+0.2" },
          ],
          [
            "#buttonBook",
            { y: 0, scale: 1, opacity: 1 },
            { duration: 0.25, at: "+0.2" },
          ],
          // 4. cursor moves to Book and clicks
          [
            "#cursor",
            { left: "50%", top: "63%" },
            { duration: 0.7, ease: "easeInOut" },
          ],
          ["#cursor", press, { duration: 0.2 }],
          ["#buttonBook", press, { duration: 0.2 }],
          // 5. wait 1.2s, close the modal, send the cursor back
          [
            "#modalInline",
            { scale: 0.96, opacity: 0 },
            { duration: 0.2, at: "+0.75" },
          ],
          ["#cursor", { left: "2%", top: "8%" }, { duration: 0.6 }],
        ],
        {
          repeat: Infinity,
          repeatDelay: 1,
        },
      );

      return function () {
        controls.stop();
      };
    },
    [inView, animate, scope],
  );

  return (
    <article
      id="mockup"
      ref={scope}
      className="md:order-2 rounded-md shadow-md md:items-start overflow-hidden relative 
       shadow-black/40"
    >
      <span
        id="cursor"
        className="absolute top-2 left-2 z-20 pointer-events-none"
      >
        <MousePointer2 size={10} className="fill-black" />
      </span>

      <div
        className="h-8 bg-accent flex gap-2.5 justify-end items-center px-4 
            [&_span]:cursor-pointer [&_span]:active:scale-75 [&_span]:transition-transform 
            [&_span]:duration-200 bg-layout"
      >
        <span className="size-2.5 bg-green-500 rounded-full shadow-sm" />
        <span className="size-2.5 bg-yellow-500 rounded-full shadow-sm" />
        <span className="size-2.5 bg-red-500 rounded-full shadow-sm" />
      </div>

      <div className="p-4 w-full h-32">
        <div className="bg-layout shadow-sm rounded-lg h-full text-xs p-2 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div>
                <h2 className="text-md opacity-80">👩🏻‍⚕️</h2>
              </div>

              <span className="inline-flex flex-col">
                <h1 className="text-sm">Dr. X</h1>
                <p className="font-semibold">Cardiology</p>
              </span>
            </div>

            <div className="text-sm flex items-center bg-green-600 rounded-lg p-1.5 px-4 gap-2">
              <span className="inline-flex w-2 h-2 rounded-full bg-background">
                <span className="inline-flex w-2 h-2 rounded-full bg-background animate-ping" />
              </span>
              <h2 className="text-xs font-extrabold">Available right now</h2>
            </div>
          </div>

          <div className="flex capitalize gap-1 self-end italic">
            <Button className="scale-90" color="secondary" size="xs">
              call
              <PhoneOutgoing />
            </Button>

            <Button
              className="scale-90"
              color="white"
              size="xs"
              id="buttonSchedule"
            >
              schedule
              <CalendarFoldIcon />
            </Button>
          </div>
        </div>
      </div>

      <motion.div
        id="modalInline"
        initial={{ scale: 0, opacity: 0 }}
        className="absolute text-center top-1/2 left-1/2 shadow-md shadow-black/40 
        rounded-md inset-x-0 size-24 w-32 bg-layout-raised border border-border-vivid 
        -translate-x-1/2 -translate-y-1/2"
      >
        <div
          className="relative shadow-md rounded-md w-fit mx-auto p-1 px-2 text-xs font-semibold 
        my-4"
        >
          Mon 10 AM
        </div>

        <motion.button
          initial={{
            y: "25px",
            opacity: 0,
            scale: 0,
          }}
          id="buttonBook"
          className="p-1 px-2 rounded-md font-semibold bg-layout-raised text-xs shadow-md 
          shadow-black/40 border border-border-vivid"
        >
          Book
        </motion.button>
      </motion.div>
    </article>
  );
}

export default MockupBooking;
