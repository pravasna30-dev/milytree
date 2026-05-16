/**
 * MilyTree MCP Server
 *
 * Exposes the family tree as MCP tools so AI assistants can query
 * relationships, find paths, search people, and get astrology data.
 *
 * Run: npm run mcp
 */

import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import * as graph from '../db/graph.js';
import { RELATIONSHIP_TYPES, TAMIL_RELATIONSHIP_NAMES } from '../types.js';

const server = new McpServer({
  name: 'milytree',
  version: '0.1.0',
});

// ─── Tools ──────────────────────────────────────────────────────────────────

server.tool(
  'list_persons',
  'List all persons in the family tree',
  {},
  async () => {
    const persons = graph.getAllPersons();
    return {
      content: [{
        type: 'text',
        text: JSON.stringify(persons.map(p => ({
          id: p.id,
          name: `${p.firstName} ${p.lastName}`,
          nameTamil: p.firstNameTamil ? `${p.firstNameTamil} ${p.lastNameTamil || ''}` : null,
          gender: p.gender,
          isAlive: p.isAlive,
          birthPlace: p.placeOfBirth,
          country: p.countryOfBirth,
          occupation: p.occupation,
        })), null, 2),
      }],
    };
  },
);

server.tool(
  'get_person',
  'Get detailed information about a specific person by ID',
  { personId: z.string().describe('The ID of the person') },
  async ({ personId }) => {
    const person = graph.getPersonById(personId);
    if (!person) return { content: [{ type: 'text', text: 'Person not found' }] };
    return { content: [{ type: 'text', text: JSON.stringify(person, null, 2) }] };
  },
);

server.tool(
  'search_persons',
  'Search for persons by name, place, or occupation',
  { query: z.string().describe('Search query') },
  async ({ query }) => {
    const results = graph.searchPersons(query);
    return {
      content: [{
        type: 'text',
        text: results.length === 0
          ? 'No persons found matching the query.'
          : JSON.stringify(results.map(p => ({
              id: p.id,
              name: `${p.firstName} ${p.lastName}`,
              nameTamil: p.firstNameTamil ? `${p.firstNameTamil} ${p.lastNameTamil || ''}` : null,
              gender: p.gender,
              birthPlace: p.placeOfBirth,
              country: p.countryOfBirth,
            })), null, 2),
      }],
    };
  },
);

server.tool(
  'get_relationships',
  'Get all relationships for a person',
  { personId: z.string().describe('The ID of the person') },
  async ({ personId }) => {
    const person = graph.getPersonById(personId);
    if (!person) return { content: [{ type: 'text', text: 'Person not found' }] };

    const rels = graph.getRelationshipsForPerson(personId);
    const enriched = rels.map(r => {
      const otherId = r.fromPersonId === personId ? r.toPersonId : r.fromPersonId;
      const other = graph.getPersonById(otherId);
      return {
        type: r.type,
        typeTamil: r.typeTamil || TAMIL_RELATIONSHIP_NAMES[r.type],
        person: other ? `${other.firstName} ${other.lastName}` : 'Unknown',
        personId: otherId,
      };
    });

    return {
      content: [{
        type: 'text',
        text: `Relationships for ${person.firstName} ${person.lastName}:\n${JSON.stringify(enriched, null, 2)}`,
      }],
    };
  },
);

server.tool(
  'find_path',
  'Find how two people are related — returns the shortest relationship path between them',
  {
    fromPersonId: z.string().describe('ID of the first person'),
    toPersonId: z.string().describe('ID of the second person'),
  },
  async ({ fromPersonId, toPersonId }) => {
    const from = graph.getPersonById(fromPersonId);
    const to = graph.getPersonById(toPersonId);
    if (!from || !to) return { content: [{ type: 'text', text: 'One or both persons not found' }] };

    const path = graph.findPath(fromPersonId, toPersonId);
    if (!path) {
      return {
        content: [{
          type: 'text',
          text: `No connection found between ${from.firstName} ${from.lastName} and ${to.firstName} ${to.lastName}.`,
        }],
      };
    }

    const steps = path.nodes.map((node, i) => {
      const edge = i < path.edges.length ? path.edges[i] : null;
      return {
        person: `${node.firstName} ${node.lastName}`,
        relationship: edge ? `→ ${edge.type} (${edge.typeTamil || TAMIL_RELATIONSHIP_NAMES[edge.type] || ''})` : '',
      };
    });

    return {
      content: [{
        type: 'text',
        text: `Path from ${from.firstName} to ${to.firstName} (${path.edges.length} steps):\n${
          steps.map(s => `${s.person} ${s.relationship}`).join('\n')
        }`,
      }],
    };
  },
);

server.tool(
  'get_family_tree',
  'Get the family tree rooted at a person (downward: children, grandchildren)',
  { personId: z.string().describe('ID of the root person') },
  async ({ personId }) => {
    const tree = graph.buildFamilyTree(personId);
    if (!tree) return { content: [{ type: 'text', text: 'Person not found' }] };

    function flatten(node: any, depth = 0): string {
      const indent = '  '.repeat(depth);
      let result = `${indent}${node.person.firstName} ${node.person.lastName}`;
      if (node.spouse) result += ` ⚭ ${node.spouse.firstName} ${node.spouse.lastName}`;
      result += '\n';
      for (const child of node.children) {
        result += flatten(child, depth + 1);
      }
      return result;
    }

    return { content: [{ type: 'text', text: flatten(tree) }] };
  },
);

server.tool(
  'get_astrology_data',
  'Get astrology/Jyotish data for a person (zodiac, nakshatra, rasi, lagnam, etc.)',
  { personId: z.string().describe('ID of the person') },
  async ({ personId }) => {
    const person = graph.getPersonById(personId);
    if (!person) return { content: [{ type: 'text', text: 'Person not found' }] };

    const astro = {
      name: `${person.firstName} ${person.lastName}`,
      dateOfBirth: person.dateOfBirth,
      timeOfBirth: person.timeOfBirth,
      placeOfBirth: person.placeOfBirth,
      coordinates: person.birthLatitude ? { lat: person.birthLatitude, lng: person.birthLongitude } : null,
      zodiacSign: person.zodiacSign,
      nakshatra: person.nakshatra,
      nakshatraPada: person.nakshatraPada,
      rasi: person.rasi,
      lagnam: person.lagnam,
      tithi: person.tithi,
      yogam: person.yogam,
      karanam: person.karanam,
      tamilMonth: person.tamilMonth,
      tamilYear: person.tamilYear,
    };

    return { content: [{ type: 'text', text: JSON.stringify(astro, null, 2) }] };
  },
);

server.tool(
  'get_stats',
  'Get overall family tree statistics',
  {},
  async () => {
    const stats = graph.getStats();
    return { content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }] };
  },
);

server.tool(
  'get_geo_data',
  'Get geographic distribution of family members — shows where people were born and currently live',
  {},
  async () => {
    const clusters = graph.getGeoClusters();
    return { content: [{ type: 'text', text: JSON.stringify(clusters, null, 2) }] };
  },
);

server.tool(
  'get_relationship_types',
  'Get all available relationship types with Tamil translations',
  {},
  async () => {
    const types = RELATIONSHIP_TYPES.map(t => ({
      type: t,
      tamil: TAMIL_RELATIONSHIP_NAMES[t] || '',
    }));
    return { content: [{ type: 'text', text: JSON.stringify(types, null, 2) }] };
  },
);

// ─── Resources ──────────────────────────────────────────────────────────────

server.resource(
  'family-stats',
  'milytree://stats',
  async (uri) => ({
    contents: [{
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(graph.getStats()),
    }],
  }),
);

// ─── Start ──────────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MilyTree MCP server running on stdio');
}

main().catch(console.error);
