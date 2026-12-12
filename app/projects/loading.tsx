import { appMainClass, pageTitleClass } from "@/components/layout/appShell";

export default function ProjectsLoading() {
  return (
    <main className={appMainClass}>
      <h1 className={pageTitleClass}>プロジェクト</h1>
      <p className="mt-4 text-sm text-foreground/60">読み込み中...</p>
    </main>
  );
}
