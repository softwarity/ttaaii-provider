/**
 * TTAAII Decision Tree Branch Coverage Tests
 *
 * Ensures at least one representative test case validates each unique
 * structural branch in the WMO-386 TTAAII resolution tree.
 *
 * Branches covered:
 * - T2 resolution: T1 → T2 table (9 branches)
 * - A1 resolution: T1 → A1 table (5 branches)
 * - A2 resolution: context → A2 table (6 branches)
 * - ii resolution: context → ii table (5 branches)
 * - C1/C2 disambiguation for S/U types (4 branches)
 * - BUFR C6 subtypes by T1T2 (10 branches)
 * - CREX C7 subtypes by T2 (7 branches)
 *
 * Total: ~46 tests
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TtaaiiProvider } from '../src/provider';

describe('TTAAII Decision Tree Branch Coverage', () => {
  let provider: TtaaiiProvider;

  beforeEach(() => {
    provider = new TtaaiiProvider();
  });

  /** Assert a code is valid and complete */
  function assertValid(code: string) {
    const v = provider.validate(code);
    expect(v.valid, `${code} should be valid`).toBe(true);
    expect(v.complete, `${code} should be complete`).toBe(true);
    expect(v.errors, `${code} should have no errors`).toHaveLength(0);
  }

  /** Assert decode returns expected table IDs */
  function assertTables(
    code: string,
    expected: {
      t2Table?: string;
      a1Table?: string;
      a2Table?: string;
      iiTable?: string;
    }
  ) {
    const d = provider.decode(code);
    if (expected.t2Table) {
      expect(d.dataSubtype?.table, `${code} T2 table`).toBe(expected.t2Table);
    }
    if (expected.a1Table) {
      expect(d.areaOrType1?.table, `${code} A1 table`).toBe(expected.a1Table);
    }
    if (expected.a2Table) {
      expect(d.areaOrTime2?.table, `${code} A2 table`).toBe(expected.a2Table);
    }
    if (expected.iiTable) {
      expect(d.level?.table, `${code} ii table`).toBe(expected.iiTable);
    }
  }

  /** Assert complete() at a given prefix returns items from the expected table */
  function assertCompletionTable(prefix: string, expectedTableId: string) {
    const c = provider.complete(prefix);
    expect(c.items.length, `${prefix} should have completion items`).toBeGreaterThan(0);
    // Check that at least one item references the expected table
    const hasTable = c.items.some(i => i.table === expectedTableId);
    expect(hasTable, `${prefix} completions should include table ${expectedTableId}`).toBe(true);
  }

  // ================================================================
  // 1. T2 Resolution (T1 → T2 table) — 9 branches
  // ================================================================
  describe('T2 Resolution (T1 → T2 table)', () => {
    it('#1 B1: T1=A → Table B1', () => {
      assertValid('ACFR01');
      assertTables('ACFR01', { t2Table: 'B1' });
      assertCompletionTable('A', 'B1');
    });

    it('#2 B2: T1=D → Table B2', () => {
      assertValid('DHAA50');
      assertTables('DHAA50', { t2Table: 'B2' });
      assertCompletionTable('D', 'B2');
    });

    it('#3 B3: T1=I → Table B3', () => {
      assertValid('ISAA01');
      assertTables('ISAA01', { t2Table: 'B3' });
      assertCompletionTable('I', 'B3');
    });

    it('#4 B4: T1=O → Table B4', () => {
      assertValid('OTAA98');
      assertTables('OTAA98', { t2Table: 'B4' });
      assertCompletionTable('O', 'B4');
    });

    it('#5 B5: T1=E → Table B5', () => {
      assertValid('EIFR01');
      assertTables('EIFR01', { t2Table: 'B5' });
      assertCompletionTable('E', 'B5');
    });

    it('#6 B6: T1=P → Table B6', () => {
      assertValid('PHAA50');
      assertTables('PHAA50', { t2Table: 'B6' });
      assertCompletionTable('P', 'B6');
    });

    it('#7 B7: T1=L → Table B7', () => {
      assertValid('LAFR01');
      assertTables('LAFR01', { t2Table: 'B7' });
      assertCompletionTable('L', 'B7');
    });

    it('#8 C7_T2: T1=K → Table C7_T2', () => {
      assertValid('KSAB01');
      assertTables('KSAB01', { t2Table: 'C7_T2' });
      assertCompletionTable('K', 'C7_T2');
    });

    it('#9 null: T1=B → no T2 table', () => {
      const v = provider.validate('B');
      expect(v.valid).toBe(true);
      expect(v.complete).toBe(false);
      // B has no T2 table → completion should return no items
      const c = provider.complete('B');
      expect(c.items).toHaveLength(0);
    });
  });

  // ================================================================
  // 2. A1 Resolution (T1 → A1 table) — 5 branches
  // ================================================================
  describe('A1 Resolution (T1 → A1 table)', () => {
    it('#10 C1 country: T1=A → A1 from C1 (country first char)', () => {
      assertValid('ACFR01');
      assertTables('ACFR01', { a1Table: 'C1' });
      assertCompletionTable('AC', 'C1');
    });

    it('#11 C1+C2 combined: T1=S → A1 from C1 or C2', () => {
      assertValid('SAFR01');
      // Completion for A1 should include both C1 and C2 entries
      const c = provider.complete('SA');
      const hasC1 = c.items.some(i => i.table === 'C1');
      const hasC2 = c.items.some(i => i.table === 'C2');
      expect(hasC1, 'SA should offer C1 country entries').toBe(true);
      expect(hasC2, 'SA should offer C2 station entries').toBe(true);
    });

    it('#12 C3 geographic: T1=D → A1 from C3', () => {
      assertValid('DHAA50');
      assertTables('DHAA50', { a1Table: 'C3' });
      assertCompletionTable('DH', 'C3');
    });

    it('#13 C6 BUFR: T1=I → A1 from C6 (byT1T2)', () => {
      assertValid('ISAA01');
      assertTables('ISAA01', { a1Table: 'C6' });
      assertCompletionTable('IS', 'C6');
    });

    it('#14 C7 CREX: T1=K → A1 from C7 (A1byT2)', () => {
      assertValid('KSAB01');
      assertTables('KSAB01', { a1Table: 'C7' });
      assertCompletionTable('KS', 'C7');
    });
  });

  // ================================================================
  // 3. A2 Resolution — 6 branches
  // ================================================================
  describe('A2 Resolution', () => {
    it('#15 C1 country (2nd char): T1=A → A2 from C1 filtered by A1', () => {
      assertValid('ACFR01');
      assertTables('ACFR01', { a1Table: 'C1' }); // A1A2 = FR → C1
      // Completion for A2 after ACF should list countries starting with F
      const c = provider.complete('ACF');
      expect(c.items.length).toBeGreaterThan(0);
      const hasC1 = c.items.some(i => i.table === 'C1');
      expect(hasC1, 'ACF completions should be C1 entries').toBe(true);
    });

    it('#16 C1+C2 combined (A1 ambiguous): T1=S, A1=W → A2 from C1/C2', () => {
      assertValid('SMWA01');
      // W is ambiguous → A2 completion should offer both country and ocean area entries
      const c = provider.complete('SMW');
      expect(c.items.length).toBeGreaterThan(0);
    });

    it('#17 C1 country (A1 non-ambiguous): T1=S, A1=J → A2 from C1 only', () => {
      assertValid('SAJP01');
      // J is not a C2 station type → A2 is purely C1 filtered
      const c = provider.complete('SAJ');
      expect(c.items.length).toBeGreaterThan(0);
      const allC1 = c.items.every(i => i.table === 'C1');
      expect(allC1, 'SAJ A2 completions should all be C1').toBe(true);
    });

    it('#18 C3 geographic: T1=I → A2 from C3', () => {
      assertValid('ISAA01');
      assertTables('ISAA01', { a2Table: 'C3' });
      assertCompletionTable('ISA', 'C3');
    });

    it('#19 C4 reference time: T1=D → A2 from C4', () => {
      assertValid('DHAA50');
      assertTables('DHAA50', { a2Table: 'C4' });
      assertCompletionTable('DHA', 'C4');
    });

    it('#20 C5 regional reference time: T1=Q → A2 from C5', () => {
      assertValid('QHAA50');
      assertTables('QHAA50', { a2Table: 'C5' });
      assertCompletionTable('QHA', 'C5');
    });
  });

  // ================================================================
  // 4. ii Resolution — 5 branches
  // ================================================================
  describe('ii Resolution', () => {
    it('#21 D1 ocean depth: T1=O → ii from D1', () => {
      assertValid('OTAA98');
      assertTables('OTAA98', { iiTable: 'D1' });
      assertCompletionTable('OTAA', 'D1');
    });

    it('#22 D2 pressure levels: T1=D → ii from D2', () => {
      assertValid('DHAA50');
      assertTables('DHAA50', { iiTable: 'D2' });
      assertCompletionTable('DHAA', 'D2');
    });

    it('#23 D3_FA aviation: T1T2=FA → ii from D3_FA', () => {
      assertValid('FAFR01');
      assertCompletionTable('FAFR', 'D3_FA');
      // Verify decode gets the right table
      const c = provider.complete('FAFR');
      const d3Items = c.items.filter(i => i.table === 'D3_FA');
      expect(d3Items.length).toBeGreaterThan(0);
    });

    it('#24 D3_UA aircraft: T1T2=UA → ii from D3_UA', () => {
      assertValid('UAFR01');
      assertCompletionTable('UAFR', 'D3_UA');
      const c = provider.complete('UAFR');
      const d3Items = c.items.filter(i => i.table === 'D3_UA');
      expect(d3Items.length).toBeGreaterThan(0);
    });

    it('#25 generic_ii 00-99: T1=A → ii generic', () => {
      assertValid('ACFR01');
      assertCompletionTable('ACFR', 'generic_ii');
      // Verify 100 entries (00-99)
      const c = provider.complete('ACFR');
      expect(c.items).toHaveLength(100);
    });
  });

  // ================================================================
  // 5. C1/C2 Disambiguation (S/U types) — 4 branches
  // ================================================================
  describe('C1/C2 Disambiguation (S/U types)', () => {
    it('#26 S + A1=W → C2 ocean weather station', () => {
      assertValid('SMWA01');
      const d = provider.decode('SMWA01');
      expect(d.areaOrType1?.code).toBe('W');
      expect(d.areaOrType1?.table).toBe('C2');
      expect(d.areaOrTime2?.table).toBe('C2');
    });

    it('#27 S + A1=V → C2 mobile ships', () => {
      assertValid('SMVA01');
      const d = provider.decode('SMVA01');
      expect(d.areaOrType1?.code).toBe('V');
      expect(d.areaOrType1?.table).toBe('C2');
      expect(d.areaOrTime2?.table).toBe('C2');
    });

    it('#28 S + A1=F + A2=R → C1 country (FR=France)', () => {
      assertValid('SAFR01');
      const d = provider.decode('SAFR01');
      expect(d.areaOrType1?.code).toBe('FR');
      expect(d.areaOrType1?.table).toBe('C1');
    });

    it('#29 S + A1=F + A2=B → C2 float (FB not a valid country)', () => {
      // FB is not in C1, so F resolves as C2 station type (floats)
      // and B resolves as C2 ocean area
      assertValid('SOFB01');
      const d = provider.decode('SOFB01');
      expect(d.areaOrType1?.code).toBe('F');
      expect(d.areaOrType1?.table).toBe('C2');
      expect(d.areaOrTime2?.code).toBe('B');
      expect(d.areaOrTime2?.table).toBe('C2');
    });
  });

  // ================================================================
  // 6. BUFR C6 Subtypes (byT1T2) — 10 branches
  // ================================================================
  describe('BUFR C6 Subtypes (byT1T2)', () => {
    it('#30 IN — Satellite data BUFR', () => {
      // Get a valid A1 for IN
      const c = provider.complete('IN');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `IN${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });

    it('#31 IO — Oceanographic obs BUFR', () => {
      const c = provider.complete('IO');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `IO${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });

    it('#32 IP — Pictorial BUFR', () => {
      const c = provider.complete('IP');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `IP${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });

    it('#33 IS — Surface obs BUFR', () => {
      assertValid('ISAA01');
      assertTables('ISAA01', { t2Table: 'B3', a1Table: 'C6', a2Table: 'C3' });
    });

    it('#34 IT — Text messages BUFR', () => {
      const c = provider.complete('IT');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `IT${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });

    it('#35 IU — Upper-air obs BUFR', () => {
      assertValid('IUAA01');
      assertTables('IUAA01', { t2Table: 'B3', a1Table: 'C6', a2Table: 'C3' });
    });

    it('#36 JO — Oceanographic forecast BUFR', () => {
      const c = provider.complete('JO');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `JO${a1}A50`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });

    it('#37 JS — Surface forecast BUFR', () => {
      assertValid('JSAA50');
      assertTables('JSAA50', { t2Table: 'B3', a1Table: 'C6', a2Table: 'C4', iiTable: 'D2' });
    });

    it('#38 JT — Text forecast BUFR', () => {
      const c = provider.complete('JT');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `JT${a1}A50`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });

    it('#39 JU — Upper-air forecast BUFR', () => {
      const c = provider.complete('JU');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `JU${a1}A50`;
      assertValid(code);
      assertTables(code, { a1Table: 'C6' });
    });
  });

  // ================================================================
  // 7. CREX C7 Subtypes (A1byT2) — 7 branches
  // ================================================================
  describe('CREX C7 Subtypes (A1byT2)', () => {
    it('#40 KF — Forecasts CREX', () => {
      const c = provider.complete('KF');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `KF${a1}A01`;
      assertValid(code);
      assertTables(code, { t2Table: 'C7_T2', a1Table: 'C7', a2Table: 'C3' });
    });

    it('#41 KO — Oceanographic CREX', () => {
      const c = provider.complete('KO');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `KO${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C7' });
    });

    it('#42 KP — Pictorial CREX', () => {
      const c = provider.complete('KP');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `KP${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C7' });
    });

    it('#43 KS — Surface CREX', () => {
      assertValid('KSAB01');
      assertTables('KSAB01', { t2Table: 'C7_T2', a1Table: 'C7', a2Table: 'C3' });
    });

    it('#44 KT — Warnings CREX', () => {
      const c = provider.complete('KT');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `KT${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C7' });
    });

    it('#45 KU — Upper-air CREX', () => {
      const c = provider.complete('KU');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `KU${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C7' });
    });

    it('#46 KV — SIGWX CREX', () => {
      const c = provider.complete('KV');
      expect(c.items.length).toBeGreaterThan(0);
      const a1 = c.items[0].code;
      const code = `KV${a1}A01`;
      assertValid(code);
      assertTables(code, { a1Table: 'C7' });
    });
  });
});
