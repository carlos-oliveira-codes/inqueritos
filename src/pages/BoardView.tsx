import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Link2, Pin, StickyNote, X } from 'lucide-react';
import type { CasePackage } from '../types/case';
import type {
  BoardEdge,
  BoardNode,
  BoardNodeData,
  BoardState,
  CaseSession,
} from '../types/session';
import {
  authorFromRole,
  createEvidenceNode,
  createNoteNode,
  listPinnableEvidence,
  newBoardId,
  pinnedSourceKeys,
  type PinnableEvidence,
} from '../services/boardModel';
import type { RoleDef } from '../data/roles';
import { resolvePublicUrl } from '../utils/assets';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { BoardActionsContext, type BoardActions } from '../components/board/BoardContexts';
import { EvidenceNode, NoteNode, type BoardFlowNode } from '../components/board/BoardNodes';
import { StringEdge } from '../components/board/StringEdge';
import { PinEvidenceDrawer } from '../components/board/PinEvidenceDrawer';

interface BoardViewProps {
  caseData: CasePackage;
  session: CaseSession;
  activeRole: RoleDef | null;
  getRestriction: (locationId: string) => string | null;
  newspaperRestriction: string | null;
  onChangeBoard: (board: BoardState) => void;
  onNotify: (message: string) => void;
}

const nodeTypes = { note: NoteNode, evidence: EvidenceNode };
const edgeTypes = { string: StringEdge };

const toFlowNodes = (nodes: BoardNode[]): BoardFlowNode[] =>
  nodes.map((n) => ({ id: n.id, type: n.type, position: n.position, data: n.data }));
const toFlowEdges = (edges: BoardEdge[]): Edge[] =>
  edges.map((e) => ({ id: e.id, source: e.source, target: e.target, type: 'string' }));

const BoardCanvas: React.FC<BoardViewProps> = ({
  caseData,
  session,
  activeRole,
  getRestriction,
  newspaperRestriction,
  onChangeBoard,
  onNotify,
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<BoardFlowNode>(
    toFlowNodes(session.board.nodes)
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(toFlowEdges(session.board.edges));
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const author = useMemo(() => authorFromRole(activeRole), [activeRole]);

  // ---- Persistência (debounce) -------------------------------------------------
  const latest = useRef<BoardState>(session.board);
  const dirty = useRef(false);
  const onChangeRef = useRef(onChangeBoard);
  onChangeRef.current = onChangeBoard;
  const firstRun = useRef(true);

  useEffect(() => {
    latest.current = {
      nodes: nodes.map((n) => ({
        id: n.id,
        type: n.type as BoardNode['type'],
        position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
        data: n.data,
      })),
      edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
    };
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    dirty.current = true;
    const t = window.setTimeout(() => {
      dirty.current = false;
      onChangeRef.current(latest.current);
    }, 300);
    return () => window.clearTimeout(t);
  }, [nodes, edges]);

  // Garante o salvamento ao sair da aba antes do debounce disparar
  useEffect(
    () => () => {
      if (dirty.current) {
        dirty.current = false;
        onChangeRef.current(latest.current);
      }
    },
    []
  );

  // ---- Ações dos cartões ---------------------------------------------------------
  const updateData = useCallback(
    (id: string, patch: Partial<BoardNodeData>) =>
      setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n))),
    [setNodes]
  );

  const deleteNode = useCallback(
    (id: string) => {
      setNodes((ns) => ns.filter((n) => n.id !== id));
      setEdges((es) => es.filter((e) => e.source !== id && e.target !== id));
      setConnectFromId((c) => (c === id ? null : c));
    },
    [setNodes, setEdges]
  );

  const link = useCallback(
    (source: string, target: string): boolean => {
      if (source === target) return false;
      let created = false;
      setEdges((es) => {
        const exists = es.some(
          (e) =>
            (e.source === source && e.target === target) ||
            (e.source === target && e.target === source)
        );
        if (exists) return es;
        created = true;
        return [...es, { id: newBoardId('str'), source, target, type: 'string' }];
      });
      return created;
    },
    [setEdges]
  );

  const actions = useMemo<BoardActions>(
    () => ({
      connectFromId,
      toggleConnect: (id) => setConnectFromId((c) => (c === id ? null : id)),
      deleteNode,
      updateData,
      openImage: (data) => {
        if (!data.imageUrl) return;
        setLightbox({
          src: resolvePublicUrl(data.imageUrl),
          label: data.label ?? data.caption ?? 'Evidência',
          caption: data.caption,
          badge: data.origin,
          variant: data.kind === 'jornal' ? 'press' : (data.kind as LightboxImage['variant']),
        });
      },
    }),
    [connectFromId, deleteNode, updateData]
  );

  const onConnect = useCallback(
    (c: Connection) => {
      if (c.source && c.target) link(c.source, c.target);
    },
    [link]
  );

  // Modo "Conectar Linha" (toque): 1º cartão já escolhido → toque no 2º liga os dois
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: BoardFlowNode) => {
      if (!connectFromId) return;
      if (node.id === connectFromId) {
        setConnectFromId(null);
        return;
      }
      const ok = link(connectFromId, node.id);
      setConnectFromId(null);
      onNotify(ok ? 'Barbante vermelho esticado entre os cartões.' : 'Esses cartões já estão ligados.');
    },
    [connectFromId, link, onNotify]
  );

  // ---- Criação de cartões ----------------------------------------------------------
  const centerPosition = useCallback(() => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    const jitter = () => (Math.random() - 0.5) * 60;
    if (!rect) return { x: 40, y: 40 };
    const p = screenToFlowPosition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    return { x: p.x - 110 + jitter(), y: p.y - 100 + jitter() };
  }, [screenToFlowPosition]);

  const addNote = () => {
    const [n] = toFlowNodes([createNoteNode(centerPosition(), author)]);
    setNodes((ns) => [...ns.map((x) => ({ ...x, selected: false })), { ...n, selected: true }]);
  };

  const pinnable = useMemo(
    () =>
      listPinnableEvidence(caseData, session, (id) => Boolean(getRestriction(id)), Boolean(newspaperRestriction)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [caseData, session.visitedLocationIds, session.readArticleIds, getRestriction, newspaperRestriction]
  );
  const pinnedKeys = useMemo(
    () => pinnedSourceKeys({ nodes: nodes.map((n) => ({ ...n, type: n.type as BoardNode['type'] })), edges: [] }),
    [nodes]
  );

  const pinEvidence = (item: PinnableEvidence) => {
    if (pinnedKeys.includes(item.draft.sourceKey)) return;
    const [n] = toFlowNodes([createEvidenceNode(item.draft, centerPosition(), author)]);
    setNodes((ns) => [...ns, n]);
    onNotify(`Evidência ${item.draft.origin} fixada no Quadro.`);
  };

  const connecting = connectFromId !== null;

  return (
    <BoardActionsContext.Provider value={actions}>
      <div ref={wrapperRef} className="board-flow absolute inset-0">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={{ type: 'string' }}
          connectionMode={ConnectionMode.Loose}
          connectionRadius={36}
          connectionLineStyle={{ stroke: '#B3261E', strokeWidth: 3 }}
          deleteKeyCode={['Backspace', 'Delete']}
          minZoom={0.25}
          maxZoom={1.8}
          fitView={session.board.nodes.length > 0}
          fitViewOptions={{ padding: 0.25, maxZoom: 1 }}
          proOptions={{ hideAttribution: true }}
          style={{ background: '#121316' }}
        >
          <Background variant={BackgroundVariant.Lines} gap={40} lineWidth={1} color="rgba(233,228,216,0.045)" />
          <Background
            id="dots"
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.2}
            color="rgba(217,164,4,0.12)"
          />
          <Controls showInteractive={false} position="bottom-left" />
          <MiniMap
            pannable
            zoomable
            className="!hidden md:!block"
            maskColor="rgba(18,19,22,0.75)"
            nodeColor="#D6C7A9"
            style={{ background: '#1B1D22', border: '1px solid #33373F' }}
          />

          <Panel position="top-left" className="!m-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={addNote}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-brass-500 bg-brass-500 px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink hover:bg-brass-400"
            >
              <StickyNote className="h-4 w-4" />
              Nova Nota
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-asphalt-600 bg-asphalt-900 px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-parchment-100 hover:border-brass-400 hover:text-brass-300"
            >
              <Pin className="h-4 w-4" />
              Fixar Evidência
              {pinnable.length > 0 && (
                <span className="border border-asphalt-600 px-1.5 text-[10px] text-brass-300">
                  {pinnable.length}
                </span>
              )}
            </button>
          </Panel>

          {connecting && (
            <Panel position="top-center" className="!m-2">
              <div className="flex items-center gap-3 border-2 border-brass-400 bg-asphalt-950 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-brass-300">
                <Link2 className="h-4 w-4 shrink-0" />
                <span>Toque em outro cartão para ligar</span>
                <button
                  type="button"
                  onClick={() => setConnectFromId(null)}
                  aria-label="Cancelar conexão"
                  className="cursor-pointer border border-asphalt-600 p-1.5 text-parchment-100 hover:border-stamp"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </Panel>
          )}

          {nodes.length === 0 && (
            <Panel position="top-center" className="!mt-24 !max-w-sm">
              <p className="border border-dashed border-asphalt-600 bg-asphalt-900/90 p-4 text-center font-mono text-xs leading-relaxed text-parchment-300">
                Quadro vazio. Crie uma <span className="text-brass-300">Nova Nota</span> ou fixe
                imagens de locais visitados e matérias lidas. Ligue cartões pelo pino ou use{' '}
                <span className="text-stamp-400">Conectar</span> ao selecionar um cartão.
              </p>
            </Panel>
          )}
        </ReactFlow>
      </div>

      <PinEvidenceDrawer
        open={drawerOpen}
        items={pinnable}
        pinnedKeys={pinnedKeys}
        onPin={pinEvidence}
        onClose={() => setDrawerOpen(false)}
      />
      <ImageLightbox image={lightbox} onClose={() => setLightbox(null)} />
    </BoardActionsContext.Provider>
  );
};

export const BoardView: React.FC<BoardViewProps> = (props) => (
  <ReactFlowProvider>
    <BoardCanvas {...props} />
  </ReactFlowProvider>
);
