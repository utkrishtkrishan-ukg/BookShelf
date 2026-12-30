import RepositoryDetail from "../../../components/repository-detail";

export default async function RepositoryPage({ params }) {
  const { owner, repo } = await params;
  return <RepositoryDetail owner={owner} repo={repo} />;
}
