import { appMainClass, pageTitleClass } from "@/components/layout/appShell";
import { ProjectsManager } from "@/components/projects/ProjectsManager";
import { RefreshableErrorBanner } from "@/components/shared/ErrorBanner";
import { fetchProjects } from "@/lib/api/projects.server";
import {
  isUnauthorizedError,
  readApiClientError,
} from "@/lib/api/errors";
import { projectsFromDto } from "@/lib/types/project";

export default async function ProjectsPage() {
  let projects: ReturnType<typeof projectsFromDto> = [];
  let listError: string | null = null;
  let unauthorized = false;

  try {
    projects = projectsFromDto(await fetchProjects());
  } catch (error) {
    unauthorized = isUnauthorizedError(error);
    listError = readApiClientError(
      error,
      "プロジェクトの取得に失敗しました",
    );
  }

  return (
    <main className={appMainClass}>
      <h1 className={pageTitleClass}>プロジェクト</h1>
      {listError ? (
        <div className="mt-4">
          <RefreshableErrorBanner
            title="プロジェクトの取得に失敗しました"
            message={listError}
            unauthorized={unauthorized}
          />
        </div>
      ) : (
        <ProjectsManager initialProjects={projects} />
      )}
    </main>
  );
}
