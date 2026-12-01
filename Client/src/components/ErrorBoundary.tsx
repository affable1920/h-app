import {
  isRouteErrorResponse,
  useNavigate,
  useRouteError,
} from "react-router-dom";
import { PageLayout } from "./routes/PageLayout";
import Button from "./lib/button/Button";

function ErrorBoundary() {
  const ex = useRouteError();
  const navigate = useNavigate();

  return (
    <PageLayout>
      <section className="p-8 py-6">
        {isRouteErrorResponse(ex) ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg ">
                <em>
                  {ex.status} - {ex.statusText}
                </em>
              </h2>
              {ex.status === 403 && (
                <p className="text-base text-text-normal">
                  <strong>
                    <em>You are not authorized to access this resource ..</em>
                  </strong>
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 grow [&_button]:italic">
              <Button
                size="xs"
                color="white"
                onClick={function () {
                  navigate("/app");
                }}
              >
                Home Page
              </Button>
            </div>
          </div>
        ) : (
          <div></div>
        )}
      </section>
    </PageLayout>
  );
}

export default ErrorBoundary;
