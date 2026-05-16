import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import { persons } from '../lib/api';
import type { Person, Relationship } from '../lib/types';

// ─── Custom Node Component ──────────────────────────────────────────────────

function PersonNode({ data }: { data: { person: Person; isRoot: boolean } }) {
  const { person, isRoot } = data;
  const navigate = useNavigate();

  return (
    <div
      className={`group cursor-pointer transition-all duration-200 hover:scale-105 ${
        isRoot ? 'glow-green' : ''
      }`}
      onClick={() => navigate(`/person/${person.id}`)}
    >
      <div className={`glass rounded-2xl p-4 min-w-[180px] max-w-[220px] border ${
        isRoot
          ? 'border-emerald-500/40'
          : person.gender === 'male'
            ? 'border-blue-500/20'
            : person.gender === 'female'
              ? 'border-pink-500/20'
              : 'border-purple-500/20'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 ${
            person.gender === 'male'
              ? 'bg-blue-500/15 text-blue-400'
              : person.gender === 'female'
                ? 'bg-pink-500/15 text-pink-400'
                : 'bg-purple-500/15 text-purple-400'
          }`}>
            {person.photoUrl ? (
              <img src={person.photoUrl} alt="" className="w-12 h-12 rounded-xl object-cover" />
            ) : (
              person.firstName[0] + person.lastName[0]
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {person.firstName} {person.lastName}
            </p>
            {person.firstNameTamil && (
              <p className="tamil text-xs truncate">
                {person.firstNameTamil}
              </p>
            )}
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {person.dateOfBirth ? new Date(person.dateOfBirth).getFullYear() : ''}
              {person.dateOfDeath ? ` – ${new Date(person.dateOfDeath).getFullYear()}` : ''}
              {!person.isAlive && !person.dateOfDeath ? ' (deceased)' : ''}
            </p>
          </div>
        </div>
        {person.occupation && (
          <p className="text-[10px] text-zinc-500 mt-2 truncate">{person.occupation}</p>
        )}
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = {
  person: PersonNode,
};

// ─── Layout with Dagre ──────────────────────────────────────────────────────

function layoutGraph(nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 120, nodesep: 60 });

  nodes.forEach(node => g.setNode(node.id, { width: 220, height: 100 }));
  edges.forEach(edge => g.setEdge(edge.source, edge.target));

  dagre.layout(g);

  return {
    nodes: nodes.map(node => {
      const pos = g.node(node.id);
      return { ...node, position: { x: pos.x - 110, y: pos.y - 50 } };
    }),
    edges,
  };
}

// ─── Tree View Page ─────────────────────────────────────────────────────────

export default function TreeView() {
  const { personId } = useParams<{ personId: string }>();
  const navigate = useNavigate();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [allPersons, setAllPersons] = useState<Person[]>([]);
  const [rootId, setRootId] = useState<string>(personId || '');
  const [loading, setLoading] = useState(true);

  const buildTree = useCallback(async (selectedRootId?: string) => {
    setLoading(true);
    try {
      const [allPeople, allRels] = await Promise.all([
        persons.list(),
        fetch('/api/relationships').then(r => r.json()).then(j => j.data as Relationship[]),
      ]);
      setAllPersons(allPeople);

      const rid = selectedRootId || allPeople[0]?.id;
      if (!rid) return;
      setRootId(rid);

      // Build nodes from all persons connected via relationships
      const connectedIds = new Set<string>();
      const queue = [rid];
      connectedIds.add(rid);

      // BFS to find all connected persons
      while (queue.length > 0) {
        const current = queue.shift()!;
        for (const rel of allRels) {
          const otherId = rel.fromPersonId === current ? rel.toPersonId
            : rel.toPersonId === current ? rel.fromPersonId : null;
          if (otherId && !connectedIds.has(otherId)) {
            connectedIds.add(otherId);
            queue.push(otherId);
          }
        }
      }

      const nodeList: Node[] = [...connectedIds].map(id => {
        const person = allPeople.find(p => p.id === id);
        if (!person) return null;
        return {
          id: person.id,
          type: 'person',
          data: { person, isRoot: person.id === rid },
          position: { x: 0, y: 0 },
        };
      }).filter((n): n is Node => n !== null);

      // Build edges — prefer parent-child for tree structure
      const parentChildTypes = new Set(['FATHER', 'MOTHER']);
      const spouseTypes = new Set(['SPOUSE']);
      const seenEdges = new Set<string>();
      const edgeList: Edge[] = [];

      for (const rel of allRels) {
        if (!connectedIds.has(rel.fromPersonId) || !connectedIds.has(rel.toPersonId)) continue;
        const edgeKey = [rel.fromPersonId, rel.toPersonId].sort().join('-');
        if (seenEdges.has(edgeKey)) continue;
        seenEdges.add(edgeKey);

        const isSpouse = spouseTypes.has(rel.type);
        edgeList.push({
          id: rel.id,
          source: rel.fromPersonId,
          target: rel.toPersonId,
          type: 'default',
          style: {
            stroke: isSpouse ? '#f43f5e' : parentChildTypes.has(rel.type) ? '#22c55e' : '#52525b',
            strokeWidth: isSpouse ? 2 : parentChildTypes.has(rel.type) ? 2 : 1,
            strokeDasharray: isSpouse ? '6 3' : undefined,
          },
          label: isSpouse ? '💍' : undefined,
          animated: isSpouse,
        });
      }

      const laid = layoutGraph(nodeList, edgeList);
      setNodes(laid.nodes);
      setEdges(laid.edges);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    buildTree(personId);
  }, [personId, buildTree]);

  return (
    <div className="h-screen w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#27272a" gap={20} size={1} />
        <Controls />
        <MiniMap
          nodeColor={n => {
            const gender = n.data?.person?.gender;
            return gender === 'male' ? '#3b82f6' : gender === 'female' ? '#ec4899' : '#a855f7';
          }}
          maskColor="rgba(0,0,0,0.8)"
        />

        {/* Root selector panel */}
        <Panel position="top-left" className="glass rounded-xl p-4 m-4">
          <label className="block text-xs text-zinc-500 mb-2">View tree from:</label>
          <select
            value={rootId}
            onChange={e => {
              navigate(`/tree/${e.target.value}`);
              buildTree(e.target.value);
            }}
            className="w-64 px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm"
          >
            {allPersons.map(p => (
              <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
            ))}
          </select>
          <div className="flex items-center gap-4 mt-3 text-[10px] text-zinc-500">
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-emerald-500 inline-block"></span> Parent-Child
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-rose-500 inline-block border-dashed"></span> Spouse
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-0.5 bg-zinc-600 inline-block"></span> Other
            </span>
          </div>
        </Panel>

        {loading && (
          <Panel position="top-center" className="glass rounded-xl px-6 py-3 m-4">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-zinc-400">Loading family tree...</span>
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
