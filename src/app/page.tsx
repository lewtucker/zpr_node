import { NodeCard } from '@/components/node-card';

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold font-headline tracking-tight text-foreground">
            ZPR Echo Network
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            A network traffic simulation between{' '}
            <span className="font-code">ZPR_Node</span> instances.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <NodeCard nodeId={1} />
          <NodeCard nodeId={2} />
          <NodeCard nodeId={3} />
        </div>
      </div>
    </main>
  );
}
