/** Bloco de código ou JSON, com rolagem quando passa da altura máxima. */
export function CodeBlock({ children, maxHeight }: { children: string; maxHeight?: number }) {
  return (
    <pre className="code" style={maxHeight ? { maxHeight } : undefined}>
      {children}
    </pre>
  );
}
