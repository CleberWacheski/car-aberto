import { KnowledgeReference } from "@/components/knowledge/knowledge-reference";
import { KnowledgeScreen } from "@/components/knowledge/knowledge-screen";

export default function KnowledgePage() {
  return <KnowledgeScreen reference={<KnowledgeReference />} />;
}
