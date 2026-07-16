import {
  QueryClient,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { fetchNotes } from "@/lib/api";
import Notes from "./Notes.client";

export const dynamic = "force-dynamic";

interface NotesFilterPageProps {
  params: Promise<{ slug: string[] }>;
}

const NotesFilterPage = async ({ params }: NotesFilterPageProps) => {
  const { slug } = await params;
  const [rawTag] = slug;
  const tag = rawTag === "all" ? undefined : rawTag;

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["notes", 1, "", tag ?? "all"],
    queryFn: () => fetchNotes({ page: 1, perPage: 12, search: "", tag }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Notes tag={tag} />
    </HydrationBoundary>
  );
};

export default NotesFilterPage;
