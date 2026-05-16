#!/usr/bin/env node

/**
 * MilyTree CLI
 *
 * Command-line interface for managing the family tree database.
 * Run: npm run cli -- <command>
 *
 * Examples:
 *   npm run cli -- list
 *   npm run cli -- search "Krishnan"
 *   npm run cli -- show <id>
 *   npm run cli -- tree <id>
 *   npm run cli -- path <fromId> <toId>
 *   npm run cli -- stats
 *   npm run cli -- export
 */

import { Command } from 'commander';
import * as graph from '../server/db/graph.js';
import { TAMIL_RELATIONSHIP_NAMES } from '../server/types.js';

const program = new Command();

program
  .name('milytree')
  .description('MilyTree — Family Heritage CLI')
  .version('0.1.0');

// ─── list ───────────────────────────────────────────────────────────────────

program
  .command('list')
  .description('List all persons in the family tree')
  .option('-f, --format <format>', 'Output format: table or json', 'table')
  .action((opts) => {
    const persons = graph.getAllPersons();

    if (opts.format === 'json') {
      console.log(JSON.stringify(persons, null, 2));
      return;
    }

    console.log('\n  MilyTree — Family Members\n');
    console.log('  ' + '-'.repeat(90));
    console.log(
      '  ' +
      'Name'.padEnd(25) +
      'Tamil'.padEnd(20) +
      'Gender'.padEnd(8) +
      'Born'.padEnd(15) +
      'Place'.padEnd(20) +
      'Status'
    );
    console.log('  ' + '-'.repeat(90));

    for (const p of persons) {
      console.log(
        '  ' +
        `${p.firstName} ${p.lastName}`.padEnd(25) +
        (p.firstNameTamil || '-').padEnd(20) +
        p.gender.padEnd(8) +
        (p.dateOfBirth || '-').padEnd(15) +
        (p.placeOfBirth || '-').padEnd(20) +
        (p.isAlive ? '✓ Alive' : '✗ Deceased')
      );
    }
    console.log(`\n  Total: ${persons.length} persons\n`);
  });

// ─── search ─────────────────────────────────────────────────────────────────

program
  .command('search <query>')
  .description('Search for persons by name, place, or occupation')
  .action((query) => {
    const results = graph.searchPersons(query);
    if (results.length === 0) {
      console.log('\n  No results found.\n');
      return;
    }
    console.log(`\n  Found ${results.length} result(s):\n`);
    for (const p of results) {
      console.log(`  • ${p.firstName} ${p.lastName} (${p.firstNameTamil || ''}) — ${p.placeOfBirth || 'Unknown'}, ${p.countryOfBirth || ''}`);
    }
    console.log();
  });

// ─── show ───────────────────────────────────────────────────────────────────

program
  .command('show <id>')
  .description('Show detailed information about a person')
  .action((id) => {
    const person = graph.getPersonById(id);
    if (!person) {
      console.log('\n  Person not found.\n');
      return;
    }

    console.log(`\n  ╔════════════════════════════════════════╗`);
    console.log(`  ║  ${person.firstName} ${person.lastName}`.padEnd(43) + '║');
    if (person.firstNameTamil) {
      console.log(`  ║  ${person.firstNameTamil} ${person.lastNameTamil || ''}`.padEnd(43) + '║');
    }
    console.log(`  ╚════════════════════════════════════════╝\n`);

    const info: [string, string][] = [
      ['Gender', person.gender],
      ['Status', person.isAlive ? 'Living' : 'Deceased'],
      ['Born', [person.dateOfBirth, person.timeOfBirth].filter(Boolean).join(' at ')],
      ['Birthplace', [person.placeOfBirth, person.stateOfBirth, person.countryOfBirth].filter(Boolean).join(', ')],
      ['Zodiac', person.zodiacSign || '-'],
      ['Nakshatra', person.nakshatra ? `${person.nakshatra}${person.nakshatraPada ? ` (Pada ${person.nakshatraPada})` : ''}` : '-'],
      ['Rasi', person.rasi || '-'],
      ['Lagnam', person.lagnam || '-'],
      ['Occupation', person.occupation || '-'],
      ['Current Location', [person.currentCity, person.currentState, person.currentCountry].filter(Boolean).join(', ') || '-'],
    ];

    for (const [label, value] of info) {
      if (value && value !== '-') {
        console.log(`  ${label.padEnd(18)} ${value}`);
      }
    }

    const rels = graph.getRelationshipsForPerson(id);
    if (rels.length > 0) {
      console.log('\n  Relationships:');
      for (const r of rels) {
        const otherId = r.fromPersonId === id ? r.toPersonId : r.fromPersonId;
        const other = graph.getPersonById(otherId);
        const tamilLabel = r.typeTamil || TAMIL_RELATIONSHIP_NAMES[r.type] || '';
        console.log(`    ${r.type.padEnd(20)} → ${other ? `${other.firstName} ${other.lastName}` : 'Unknown'} ${tamilLabel ? `(${tamilLabel})` : ''}`);
      }
    }
    console.log();
  });

// ─── tree ───────────────────────────────────────────────────────────────────

program
  .command('tree <id>')
  .description('Display the family tree rooted at a person')
  .action((id) => {
    const tree = graph.buildFamilyTree(id);
    if (!tree) {
      console.log('\n  Person not found.\n');
      return;
    }

    console.log('\n  Family Tree:\n');

    function print(node: any, prefix = '', isLast = true) {
      const connector = prefix === '' ? '' : isLast ? '└── ' : '├── ';
      let line = `${prefix}${connector}${node.person.firstName} ${node.person.lastName}`;
      if (node.spouse) line += ` ⚭ ${node.spouse.firstName} ${node.spouse.lastName}`;
      console.log(`  ${line}`);

      const childPrefix = prefix + (prefix === '' ? '' : isLast ? '    ' : '│   ');
      node.children.forEach((child: any, i: number) => {
        print(child, childPrefix, i === node.children.length - 1);
      });
    }

    print(tree);
    console.log();
  });

// ─── path ───────────────────────────────────────────────────────────────────

program
  .command('path <fromId> <toId>')
  .description('Find the relationship path between two persons')
  .action((fromId, toId) => {
    const path = graph.findPath(fromId, toId);
    if (!path) {
      console.log('\n  No connection found.\n');
      return;
    }

    console.log(`\n  Relationship Path (${path.edges.length} steps):\n`);
    path.nodes.forEach((person, i) => {
      console.log(`  ${person.firstName} ${person.lastName}`);
      if (i < path.edges.length) {
        const edge = path.edges[i];
        const tamil = edge.typeTamil || TAMIL_RELATIONSHIP_NAMES[edge.type] || '';
        console.log(`    ↓ ${edge.type} ${tamil ? `(${tamil})` : ''}`);
      }
    });
    console.log();
  });

// ─── stats ──────────────────────────────────────────────────────────────────

program
  .command('stats')
  .description('Show family tree statistics')
  .action(() => {
    const stats = graph.getStats();
    console.log('\n  MilyTree Statistics\n');
    console.log(`  Total Members:      ${stats.totalPersons}`);
    console.log(`  Living:             ${stats.alivePersons}`);
    console.log(`  Deceased:           ${stats.deceasedPersons}`);
    console.log(`  Relationships:      ${stats.totalRelationships}`);
    console.log(`  Photos:             ${stats.totalPhotos}`);
    console.log(`  Countries:          ${stats.countryCount} (${stats.countries.join(', ')})`);
    console.log();
  });

// ─── export ─────────────────────────────────────────────────────────────────

program
  .command('export')
  .description('Export entire family tree as JSON')
  .action(() => {
    const persons = graph.getAllPersons();
    const relationships = graph.getAllRelationships();
    const data = { persons, relationships, exportedAt: new Date().toISOString() };
    console.log(JSON.stringify(data, null, 2));
  });

program.parse();
