import { Outlet } from "react-router-dom";
import NavBar from "../NavBar";
import { useEffect } from "react";
import { config } from "@/core/config";
import queryClient from "@/core/query-client";
import { toast } from "sonner";

function Layout() {
  useEffect(function () {
    const es = new EventSource(config.api_url + "/auth/events", {
      withCredentials: true,
    });

    function listen(ev: MessageEvent) {
      const event = JSON.parse(ev.data);

      if (event.type === "appointment_updated") {
        queryClient.invalidateQueries({
          queryKey: ["auth", "me", "appointments"],
        });

        toast.info("Your appointments were updated ..!");
      }

      console.log("SSE EVENT ...");
      console.log(event);
    }

    es.addEventListener("message", listen);

    return function () {
      es.removeEventListener("message", listen);
    };
  }, []);

  return (
    <>
      <NavBar />

      <main className="pt-16 px-8 py-6">
        <Outlet />
      </main>
    </>
  );
}

export default Layout;
