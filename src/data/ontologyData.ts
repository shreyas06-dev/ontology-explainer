export type ViewId = 'reality' | 'explorer' | 'lens'
export type LensMode = 'peacetime' | 'crisis'

export type ObjectTypeId =
  | 'Supplier'
  | 'Material'
  | 'Factory'
  | 'Equipment'
  | 'Order'
  | 'Shipment'
  | 'Customer'
  | 'ConflictZone'
  | 'SanctionedEntity'
  | 'ComplianceHold'

export interface PropertyDef {
  key: string
  label: string
  plainLabel: string
  type: 'text' | 'status' | 'money' | 'percent' | 'number' | 'date' | 'id'
  value: string
  isPrimaryKey?: boolean
}

export interface OntologyObject {
  id: string
  type: ObjectTypeId
  plainType: string
  title: string
  subtitle: string
  code: string
  layer: 'core' | 'crisis'
  position: { x: number; y: number; w: number; h: number }
  status: string
  statusTone: 'neutral' | 'risk' | 'resolved' | 'hold'
  story: string
  properties: PropertyDef[]
}

export interface OntologyLink {
  id: string
  type: string
  label: string
  plainPhrase: string
  sourceId: string
  targetId: string
  cardinality: '1:1' | '1:N' | 'N:1' | 'M:N'
  plainCardinality: string
  layer: 'core' | 'crisis'
  active?: boolean
  route?: 'horizontal' | 'vertical' | 'arch-top' | 'curve-left' | 'curve-hold'
  labelOffset?: { x: number; y: number }
}

export interface PropertyMutation {
  objectId: string
  objectTitle: string
  objectType: ObjectTypeId
  propertyKey: string
  propertyLabel: string
  before: string
  after: string
}

export interface ActionPreviewItem {
  objectId: string
  objectTitle: string
  summary: string
}

export interface ActionExecutionResult {
  nextObjects: Record<string, OntologyObject>
  nextLinks: OntologyLink[]
  mutations: PropertyMutation[]
  impactedObjectIds: string[]
  impactedLinkIds: string[]
  headline: string
  summary: string
  functionCall: string
}

export interface ActionTypeDef {
  id: string
  actionTypeId: string
  label: string
  ownerObjectId: string
  targetTypes: ObjectTypeId[]
  lensAvailability: 'both' | 'crisis'
  functionName: string
  functionSnippet: string
  plainSummary: string
  preconditionPlain: string
  isCompleted: (objects: Record<string, OntologyObject>, lens: LensMode) => boolean
  previewImpact: (objects: Record<string, OntologyObject>, lens: LensMode) => ActionPreviewItem[]
  execute: (objects: Record<string, OntologyObject>, links: OntologyLink[], lens: LensMode) => ActionExecutionResult
  blockedReason?: (objects: Record<string, OntologyObject>, lens: LensMode) => string | null
}

export interface CsvRow {
  rowNum: number
  order_id: string
  customer_email: string
  sku: string
  qty: string
  price: string
  note: string
  mapsToObjectIds: string[]
  whyMessy: string
}

export interface AuditEntry {
  id: string
  timestamp: string
  actionId: string
  actionTypeId: string
  actionLabel: string
  functionCall: string
  lens: LensMode
  headline: string
  summary: string
  mutations: PropertyMutation[]
  impactedObjectIds: string[]
  snapshotBefore: {
    objects: Record<string, OntologyObject>
    links: OntologyLink[]
  }
}

export const GRAPH_DIMENSIONS = {
  width: 1110,
  height: 660,
}

export const OBJECT_TYPE_META: Record<
  ObjectTypeId,
  { plainName: string; schemaId: string; layer: 'core' | 'crisis'; description: string }
> = {
  Supplier: {
    plainName: 'Vendor',
    schemaId: 'Object Type: Supplier',
    layer: 'core',
    description: 'Companies that sell us raw parts.',
  },
  Material: {
    plainName: 'Part',
    schemaId: 'Object Type: Material',
    layer: 'core',
    description: 'Parts we keep in stock and build with.',
  },
  Factory: {
    plainName: 'Plant',
    schemaId: 'Object Type: Factory',
    layer: 'core',
    description: 'Where parts are assembled into finished goods.',
  },
  Equipment: {
    plainName: 'Machine',
    schemaId: 'Object Type: Equipment',
    layer: 'core',
    description: 'Machines on the factory floor that do the work.',
  },
  Order: {
    plainName: 'Order',
    schemaId: 'Object Type: Order',
    layer: 'core',
    description: 'A promise to deliver goods to a customer by a date.',
  },
  Shipment: {
    plainName: 'Delivery',
    schemaId: 'Object Type: Shipment',
    layer: 'core',
    description: 'Cargo currently traveling by sea, rail, or air.',
  },
  Customer: {
    plainName: 'Buyer',
    schemaId: 'Object Type: Customer',
    layer: 'core',
    description: 'The company paying us (with a strict deadline).',
  },
  ConflictZone: {
    plainName: 'Danger Area',
    schemaId: 'Object Type: ConflictZone',
    layer: 'crisis',
    description: 'An unsafe region that ships are now warned to avoid.',
  },
  SanctionedEntity: {
    plainName: 'Blocked Owner',
    schemaId: 'Object Type: SanctionedEntity',
    layer: 'crisis',
    description: 'A restricted group that secretly owns part of a vendor.',
  },
  ComplianceHold: {
    plainName: 'Customs Stop',
    schemaId: 'Object Type: ComplianceHold',
    layer: 'crisis',
    description: 'An automatic pause stopping a shipment from leaving port.',
  },
}

/**
 * Simple everyday example showing how ONE flat spreadsheet mixes
 * three separate real-world things (an Order, a Customer, and a Part)
 * over and over inside every single row.
 */
export const RAW_CSV_ROWS: CsvRow[] = [
  {
    rowNum: 1,
    order_id: 'ORD-8841',
    customer_email: 'ops@nordicaero.com',
    sku: 'ACTUATOR-90',
    qty: '120',
    price: '$1,840',
    note: 'Shipped late',
    mapsToObjectIds: ['ORD-8841', 'CUS-019', 'MAT-TI90', 'SHP-4402'],
    whyMessy: 'One row jams an Order, a Customer email, AND a Part price together.',
  },
  {
    rowNum: 2,
    order_id: 'ORD-8841',
    customer_email: 'OPS@nordicaero.com',
    sku: 'ACTUATOR-90',
    qty: '60',
    price: '1840.00',
    note: 'delayed ',
    mapsToObjectIds: ['ORD-8841', 'CUS-019', 'MAT-TI90', 'SHP-4402'],
    whyMessy: 'Same order typed twice with different capitalization and price format.',
  },
  {
    rowNum: 3,
    order_id: 'ORD-8841',
    customer_email: 'ops@nordicaero.com',
    sku: 'ACTUATOR-90',
    qty: '0',
    price: '$1,840',
    note: 'Apex 100%',
    mapsToObjectIds: ['SUP-108', 'MAT-TI90', 'ORD-8841'],
    whyMessy: 'Someone stuffed a vendor note ("Apex 100%") into the note column.',
  },
  {
    rowNum: 4,
    order_id: 'ORD-8841',
    customer_email: 'ops@nordicaero.com',
    sku: 'ACTUATOR-90',
    qty: '180',
    price: '1,840',
    note: 'Machine 92%!',
    mapsToObjectIds: ['FAC-HAM', 'EQP-CNC7', 'ORD-8841'],
    whyMessy: 'A factory machine warning is hidden inside an order spreadsheet.',
  },
  {
    rowNum: 5,
    order_id: 'ORD-8841',
    customer_email: 'billing@nordicaero.com',
    sku: 'ACTUATOR-90',
    qty: '180',
    price: '$1,840',
    note: '$35k late fee',
    mapsToObjectIds: ['CUS-019', 'ORD-8841'],
    whyMessy: 'A second email for the same buyer makes computers think it’s two companies.',
  },
]

export function createInitialObjects(): Record<string, OntologyObject> {
  return {
    'SUP-108': {
      id: 'SUP-108',
      type: 'Supplier',
      plainType: 'Supplier',
      title: 'Apex Metals',
      subtitle: 'Main vendor · 14d wait',
      code: 'SUP-108',
      layer: 'core',
      position: { x: 28, y: 196, w: 202, h: 98 },
      status: '100% share',
      statusTone: 'neutral',
      story: 'Apex Metals currently builds 100% of our Actuator Parts in Germany. They take 14 days to deliver. A hidden owner (Vektor Group) owns 38% of this company.',
      properties: [
        { key: 'supplier_id', label: 'supplier_id', plainLabel: 'ID', type: 'id', value: 'SUP-108', isPrimaryKey: true },
        { key: 'allocation', label: 'allocation', plainLabel: 'Share of supply', type: 'percent', value: '100%' },
        { key: 'lead_time', label: 'lead_time', plainLabel: 'Delivery wait', type: 'text', value: '14 days' },
        { key: 'region', label: 'region', plainLabel: 'City', type: 'text', value: 'Stuttgart, Germany' },
        { key: 'status', label: 'status', plainLabel: 'Status', type: 'status', value: 'ACTIVE' },
        { key: 'owner_note', label: 'owner_flag', plainLabel: 'Partial owner', type: 'text', value: 'Vektor Group (38%)' },
      ],
    },
    'SUP-214': {
      id: 'SUP-214',
      type: 'Supplier',
      plainType: 'Supplier',
      title: 'Harbor Parts',
      subtitle: 'Backup · 9d wait',
      code: 'SUP-214',
      layer: 'core',
      position: { x: 28, y: 382, w: 202, h: 98 },
      status: 'Standby',
      statusTone: 'neutral',
      story: 'Harbor Parts is our pre-approved backup vendor in Rotterdam. They are faster (9 days instead of 14) and completely clear of restrictions, but slightly pricier per part.',
      properties: [
        { key: 'supplier_id', label: 'supplier_id', plainLabel: 'ID', type: 'id', value: 'SUP-214', isPrimaryKey: true },
        { key: 'allocation', label: 'allocation', plainLabel: 'Share of supply', type: 'percent', value: '0%' },
        { key: 'lead_time', label: 'lead_time', plainLabel: 'Delivery wait', type: 'text', value: '9 days' },
        { key: 'region', label: 'region', plainLabel: 'City', type: 'text', value: 'Rotterdam, Netherlands' },
        { key: 'status', label: 'status', plainLabel: 'Status', type: 'status', value: 'STANDBY' },
      ],
    },
    'MAT-TI90': {
      id: 'MAT-TI90',
      type: 'Material',
      plainType: 'Material',
      title: 'Actuator Parts',
      subtitle: '420 units · $1,840 ea',
      code: 'MAT-TI90',
      layer: 'core',
      position: { x: 312, y: 204, w: 202, h: 98 },
      status: '420 left',
      statusTone: 'neutral',
      story: 'This is the key metal part we need to assemble Nordic’s order. We have 420 on hand today, and each one costs $1,840 from Apex Metals.',
      properties: [
        { key: 'sku', label: 'sku', plainLabel: 'Part code', type: 'id', value: 'ACTUATOR-90', isPrimaryKey: true },
        { key: 'stock_units', label: 'stock_units', plainLabel: 'In stock', type: 'number', value: '420 units' },
        { key: 'unit_cost', label: 'unit_cost', plainLabel: 'Cost per unit', type: 'money', value: '$1,840' },
        { key: 'lead_time', label: 'lead_time', plainLabel: 'Restock time', type: 'text', value: '14 days' },
        { key: 'active_source', label: 'source', plainLabel: 'Current vendor', type: 'id', value: 'Apex Metals' },
      ],
    },
    'FAC-HAM': {
      id: 'FAC-HAM',
      type: 'Factory',
      plainType: 'Factory',
      title: 'Hamburg Plant',
      subtitle: '84% busy · Shift B',
      code: 'FAC-HAM',
      layer: 'core',
      position: { x: 312, y: 382, w: 202, h: 98 },
      status: '84% busy',
      statusTone: 'neutral',
      story: 'Our factory in Hamburg puts the Actuator Parts together for Nordic Aero. It is currently scheduled to finish building the order on Dec 26.',
      properties: [
        { key: 'plant_code', label: 'plant_code', plainLabel: 'Plant ID', type: 'id', value: 'HAMBURG-01', isPrimaryKey: true },
        { key: 'utilization', label: 'utilization', plainLabel: 'How busy', type: 'percent', value: '84%' },
        { key: 'shift_mode', label: 'shift_mode', plainLabel: 'Work shift', type: 'status', value: 'Normal Shift' },
        { key: 'readiness_date', label: 'ready_date', plainLabel: 'Ready by', type: 'date', value: 'Dec 26' },
      ],
    },
    'EQP-CNC7': {
      id: 'EQP-CNC7',
      type: 'Equipment',
      plainType: 'Equipment',
      title: 'CNC Machine #7',
      subtitle: '92% load · Running hot',
      code: 'EQP-CNC7',
      layer: 'core',
      position: { x: 312, y: 530, w: 202, h: 94 },
      status: '92% load',
      statusTone: 'risk',
      story: 'This machine is working near its limit (92% load). If we don’t ease its schedule, it could break down before Nordic’s order is finished.',
      properties: [
        { key: 'asset_id', label: 'asset_id', plainLabel: 'Machine ID', type: 'id', value: 'CNC-07', isPrimaryKey: true },
        { key: 'load_pct', label: 'load_pct', plainLabel: 'Workload', type: 'percent', value: '92%' },
        { key: 'next_maint', label: 'next_maint', plainLabel: 'Next checkup', type: 'text', value: 'In 18 days' },
        { key: 'status', label: 'status', plainLabel: 'Health', type: 'status', value: 'STRAINED' },
      ],
    },
    'SHP-4402': {
      id: 'SHP-4402',
      type: 'Shipment',
      plainType: 'Shipment',
      title: 'Ship Meridian',
      subtitle: 'Sea · Arrives Dec 30',
      code: 'SHP-4402',
      layer: 'core',
      position: { x: 596, y: 204, w: 202, h: 98 },
      status: 'Late 2d',
      statusTone: 'risk',
      story: 'Our cargo ship carrying Actuator Parts is delayed by 2 days on the sea route. It won’t arrive until Dec 30 — two days after our promised deadline.',
      properties: [
        { key: 'shipment_id', label: 'shipment_id', plainLabel: 'Tracking ID', type: 'id', value: 'SHP-4402', isPrimaryKey: true },
        { key: 'corridor', label: 'corridor', plainLabel: 'Travel route', type: 'text', value: 'Sea (Suez Canal)' },
        { key: 'eta', label: 'eta', plainLabel: 'Arrival date', type: 'date', value: 'Dec 30' },
        { key: 'freight_cost', label: 'freight_cost', plainLabel: 'Shipping cost', type: 'money', value: '$41,200' },
        { key: 'status', label: 'status', plainLabel: 'Status', type: 'status', value: 'LATE +2 DAYS' },
      ],
    },
    'ORD-8841': {
      id: 'ORD-8841',
      type: 'Order',
      plainType: 'Order',
      title: 'Order #8841',
      subtitle: '180 units · Due Dec 28',
      code: 'ORD-8841',
      layer: 'core',
      position: { x: 596, y: 382, w: 202, h: 98 },
      status: 'At risk',
      statusTone: 'risk',
      story: 'Nordic Aero ordered 180 finished units worth $331,200, promised by Dec 28. Right now it is at risk because Ship Meridian is arriving late.',
      properties: [
        { key: 'order_id', label: 'order_id', plainLabel: 'Order number', type: 'id', value: 'ORD-8841', isPrimaryKey: true },
        { key: 'quantity', label: 'quantity', plainLabel: 'Units ordered', type: 'number', value: '180 units' },
        { key: 'order_value', label: 'order_value', plainLabel: 'Order value', type: 'money', value: '$331,200' },
        { key: 'due_date', label: 'due_date', plainLabel: 'Promised by', type: 'date', value: 'Dec 28' },
        { key: 'priority', label: 'priority', plainLabel: 'Priority', type: 'status', value: 'Normal' },
        { key: 'status', label: 'status', plainLabel: 'Status', type: 'status', value: 'AT RISK' },
      ],
    },
    'CUS-019': {
      id: 'CUS-019',
      type: 'Customer',
      plainType: 'Customer',
      title: 'Nordic Aero',
      subtitle: '$35K fee if late',
      code: 'CUS-019',
      layer: 'core',
      position: { x: 880, y: 382, w: 202, h: 98 },
      status: 'At risk',
      statusTone: 'risk',
      story: 'Nordic Aero is a top-tier buyer. Under our contract, if Order #8841 arrives even one day past Dec 28, we owe them a $35,000 late penalty.',
      properties: [
        { key: 'customer_id', label: 'customer_id', plainLabel: 'Buyer ID', type: 'id', value: 'CUS-019', isPrimaryKey: true },
        { key: 'contact_email', label: 'email', plainLabel: 'Contact email', type: 'text', value: 'ops@nordicaero.com' },
        { key: 'penalty_risk', label: 'penalty_fee', plainLabel: 'Late fee risk', type: 'money', value: '$35,000' },
        { key: 'sla_status', label: 'sla_status', plainLabel: 'Deadline safety', type: 'status', value: 'EXPOSED' },
      ],
    },
    // Crisis Mode surfaced Objects (exact same real world, new way of looking at it)
    'SAN-302': {
      id: 'SAN-302',
      type: 'SanctionedEntity',
      plainType: 'SanctionedEntity',
      title: 'Flagged Owner',
      subtitle: 'Vektor Group · 38% stake',
      code: 'SAN-302',
      layer: 'crisis',
      position: { x: 28, y: 28, w: 202, h: 96 },
      status: 'Blacklisted',
      statusTone: 'hold',
      story: 'Vektor Group was just placed on an international blacklist. Nobody saw this on a normal day, but because they own 38% of Apex Metals, our supplier is now flagged too.',
      properties: [
        { key: 'entity_id', label: 'entity_id', plainLabel: 'ID', type: 'id', value: 'SAN-302', isPrimaryKey: true },
        { key: 'stake', label: 'ownership', plainLabel: 'Owns', type: 'percent', value: '38% of Apex Metals' },
        { key: 'exposure', label: 'status', plainLabel: 'Impact', type: 'status', value: 'ACTIVE RISK' },
      ],
    },
    'CNZ-07': {
      id: 'CNZ-07',
      type: 'ConflictZone',
      plainType: 'ConflictZone',
      title: 'Danger Sea Zone',
      subtitle: 'High risk · +340% ins.',
      code: 'CNZ-07',
      layer: 'crisis',
      position: { x: 596, y: 28, w: 202, h: 96 },
      status: 'Active warning',
      statusTone: 'hold',
      story: 'Conflict broke out along the exact sea lane where Ship Meridian is sailing. Insurance jumped +340%. Switching to air freight removes our cargo from this danger zone.',
      properties: [
        { key: 'zone_id', label: 'zone_id', plainLabel: 'Zone ID', type: 'id', value: 'CNZ-07', isPrimaryKey: true },
        { key: 'severity', label: 'severity', plainLabel: 'Danger level', type: 'status', value: 'HIGH' },
        { key: 'intersection', label: 'ships_inside', plainLabel: 'Ships affected', type: 'text', value: 'Ship Meridian' },
      ],
    },
    'HLD-910': {
      id: 'HLD-910',
      type: 'ComplianceHold',
      plainType: 'ComplianceHold',
      title: 'Customs Freeze',
      subtitle: 'Blocks ship & order',
      code: 'HLD-910',
      layer: 'crisis',
      position: { x: 880, y: 204, w: 202, h: 98 },
      status: 'Frozen',
      statusTone: 'hold',
      story: 'Because Flagged Owner (Vektor Group) owns part of Apex Metals, customs automatically froze Order #8841 and Ship Meridian. Swap to Harbor Parts to unlock it.',
      properties: [
        { key: 'hold_id', label: 'hold_id', plainLabel: 'Hold ID', type: 'id', value: 'HLD-910', isPrimaryKey: true },
        { key: 'trigger', label: 'cause', plainLabel: 'Triggered by', type: 'text', value: 'Vektor → Apex Metals' },
        { key: 'status', label: 'status', plainLabel: 'Gate status', type: 'status', value: 'FROZEN' },
      ],
    },
  }
}

export function createInitialLinks(): OntologyLink[] {
  return [
    {
      id: 'lnk-sup108-mat',
      type: 'supplies',
      label: 'supplies',
      plainPhrase: 'supplies parts to',
      sourceId: 'SUP-108',
      targetId: 'MAT-TI90',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'core',
      active: true,
      route: 'curve-left',
      labelOffset: { x: 0, y: -14 },
    },
    {
      id: 'lnk-sup214-mat',
      type: 'backupFor',
      label: 'backup',
      plainPhrase: 'is backup vendor for',
      sourceId: 'SUP-214',
      targetId: 'MAT-TI90',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'core',
      active: false,
      route: 'curve-left',
      labelOffset: { x: 0, y: 14 },
    },
    {
      id: 'lnk-mat-fac',
      type: 'usedAt',
      label: 'used at',
      plainPhrase: 'is assembled at',
      sourceId: 'MAT-TI90',
      targetId: 'FAC-HAM',
      cardinality: 'M:N',
      plainCardinality: 'many ↔ many',
      layer: 'core',
      active: true,
      route: 'vertical',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-fac-eqp',
      type: 'runs',
      label: 'runs',
      plainPhrase: 'operates',
      sourceId: 'FAC-HAM',
      targetId: 'EQP-CNC7',
      cardinality: '1:N',
      plainCardinality: 'one → many',
      layer: 'core',
      active: true,
      route: 'vertical',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-fac-ord',
      type: 'builds',
      label: 'builds',
      plainPhrase: 'manufactures',
      sourceId: 'FAC-HAM',
      targetId: 'ORD-8841',
      cardinality: '1:N',
      plainCardinality: 'one → many',
      layer: 'core',
      active: true,
      route: 'horizontal',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-ord-shp',
      type: 'shipsVia',
      label: 'ships via',
      plainPhrase: 'travels on',
      sourceId: 'ORD-8841',
      targetId: 'SHP-4402',
      cardinality: '1:1',
      plainCardinality: 'one → one',
      layer: 'core',
      active: true,
      route: 'vertical',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-shp-mat',
      type: 'carries',
      label: 'carries',
      plainPhrase: 'is carrying',
      sourceId: 'SHP-4402',
      targetId: 'MAT-TI90',
      cardinality: '1:N',
      plainCardinality: 'one → many',
      layer: 'core',
      active: true,
      route: 'horizontal',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-ord-cus',
      type: 'orderedBy',
      label: 'ordered by',
      plainPhrase: 'belongs to buyer',
      sourceId: 'ORD-8841',
      targetId: 'CUS-019',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'core',
      active: true,
      route: 'horizontal',
      labelOffset: { x: 0, y: 0 },
    },
    // Crisis Mode surfaced Link Types
    {
      id: 'lnk-san-sup108',
      type: 'owns',
      label: 'owns 38%',
      plainPhrase: 'secretly owns 38% of',
      sourceId: 'SAN-302',
      targetId: 'SUP-108',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'crisis',
      active: true,
      route: 'vertical',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-san-hld',
      type: 'triggers',
      label: 'triggers freeze',
      plainPhrase: 'automatically triggers',
      sourceId: 'SAN-302',
      targetId: 'HLD-910',
      cardinality: '1:N',
      plainCardinality: 'one → many',
      layer: 'crisis',
      active: true,
      route: 'arch-top',
      labelOffset: { x: -130, y: 0 },
    },
    {
      id: 'lnk-shp-cnz',
      type: 'enters',
      label: 'sails through',
      plainPhrase: 'passes right through',
      sourceId: 'SHP-4402',
      targetId: 'CNZ-07',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'crisis',
      active: true,
      route: 'vertical',
      labelOffset: { x: 64, y: -12 },
    },
    {
      id: 'lnk-shp-hld',
      type: 'heldBy',
      label: 'held by',
      plainPhrase: 'is paused by',
      sourceId: 'SHP-4402',
      targetId: 'HLD-910',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'crisis',
      active: true,
      route: 'horizontal',
      labelOffset: { x: 0, y: 0 },
    },
    {
      id: 'lnk-ord-hld',
      type: 'blockedBy',
      label: 'blocked by',
      plainPhrase: 'cannot ship due to',
      sourceId: 'ORD-8841',
      targetId: 'HLD-910',
      cardinality: 'N:1',
      plainCardinality: 'many → one',
      layer: 'crisis',
      active: true,
      route: 'curve-hold',
      labelOffset: { x: 0, y: 0 },
    },
  ]
}

function setProp(
  obj: OntologyObject,
  key: string,
  newValue: string
): { updated: OntologyObject; mutation: PropertyMutation | null } {
  const idx = obj.properties.findIndex((p) => p.key === key)
  if (idx === -1) return { updated: obj, mutation: null }
  const existing = obj.properties[idx]
  if (existing.value === newValue) return { updated: obj, mutation: null }
  const nextProps = obj.properties.slice()
  nextProps[idx] = { ...existing, value: newValue }
  return {
    updated: { ...obj, properties: nextProps },
    mutation: {
      objectId: obj.id,
      objectTitle: obj.title,
      objectType: obj.type,
      propertyKey: existing.key,
      propertyLabel: existing.plainLabel,
      before: existing.value,
      after: newValue,
    },
  }
}

export const ACTION_TYPES: ActionTypeDef[] = [
  {
    id: 'reroute_shipment',
    actionTypeId: 'Action: Re-route Shipment',
    label: 'Re-route by Air Freight',
    ownerObjectId: 'SHP-4402',
    targetTypes: ['Shipment', 'Order', 'Customer', 'ConflictZone'],
    lensAvailability: 'both',
    functionName: 'calculateAirRoute',
    functionSnippet: `function calculateAirRoute(ship, order, customer) {
  ship.route = "Air Freight (Frankfurt)"
  ship.arrival = "Dec 26"        // 4 days faster
  ship.cost += 6600              // flight fee
  order.status = "ON TRACK"
  customer.deadline = "SAFE"     // saves $35K fee!
}`,
    plainSummary:
      'Put the cargo on an airplane instead of waiting on the slow ship. Costs $6,600 more to fly, but saves a $35,000 late fee and arrives 2 days early.',
    preconditionPlain: 'Only available while cargo is still on the sea route.',
    isCompleted: (objects) =>
      objects['SHP-4402'].properties.find((p) => p.key === 'status')?.value === 'RE-ROUTED',
    previewImpact: (_objects, lens) => {
      const items: ActionPreviewItem[] = [
        { objectId: 'SHP-4402', objectTitle: 'Ship Meridian', summary: 'Moves to Air Freight · Arrives Dec 26 (+$6,600)' },
        { objectId: 'ORD-8841', objectTitle: 'Order #8841', summary: 'Changes from At risk → On track' },
        { objectId: 'CUS-019', objectTitle: 'Nordic Aero', summary: '$35,000 late fee avoided!' },
      ]
      if (lens === 'crisis') {
        items.push({ objectId: 'CNZ-07', objectTitle: 'Danger Sea Zone', summary: 'No longer sailing through danger area' })
      }
      return items
    },
    execute: (objects, links, lens) => {
      const next = { ...objects }
      const mutations: PropertyMutation[] = []

      const s0 = setProp(next['SHP-4402'], 'corridor', 'Air Freight (Frankfurt)')
      const s1 = setProp(s0.updated, 'eta', 'Dec 26')
      const s2 = setProp(s1.updated, 'freight_cost', '$47,800')
      const s3 = setProp(s2.updated, 'status', 'RE-ROUTED')
      next['SHP-4402'] = {
        ...s3.updated,
        subtitle: 'Air · Arrives Dec 26',
        status: 'Air · -2d',
        statusTone: 'resolved',
        story: 'Cargo is now flying via Frankfurt and will arrive on Dec 26 — two days ahead of Nordic Aero’s deadline.',
      }
      ;[s0, s1, s2, s3].forEach((r) => r.mutation && mutations.push(r.mutation))

      const holdActive = next['HLD-910'].properties.find((p) => p.key === 'status')?.value === 'FROZEN'
      const o0 = setProp(next['ORD-8841'], 'status', lens === 'crisis' && holdActive ? 'WAIT: CUSTOMS' : 'ON TRACK')
      next['ORD-8841'] = {
        ...o0.updated,
        status: lens === 'crisis' && holdActive ? 'Still frozen' : 'On track',
        statusTone: lens === 'crisis' && holdActive ? 'hold' : 'resolved',
        story:
          lens === 'crisis' && holdActive
            ? 'The delivery speed is fixed! Now just swap away from Apex Metals to lift the Customs Freeze.'
            : 'Nordic’s order is back on schedule to arrive two days early.',
      }
      if (o0.mutation) mutations.push(o0.mutation)

      const c0 = setProp(next['CUS-019'], 'sla_status', 'SAFE')
      const c1 = setProp(c0.updated, 'penalty_risk', '$0 (saved $35K)')
      next['CUS-019'] = {
        ...c1.updated,
        subtitle: 'Deadline protected',
        status: 'Safe ✓',
        statusTone: 'resolved',
        story: 'Good news: Nordic Aero’s deadline is now safe, and we avoided the $35,000 late fee.',
      }
      ;[c0, c1].forEach((r) => r.mutation && mutations.push(r.mutation))

      const impactedObjectIds = ['SHP-4402', 'ORD-8841', 'CUS-019']
      const impactedLinkIds = ['lnk-ord-shp', 'lnk-ord-cus']
      let nextLinks = links.slice()

      if (lens === 'crisis') {
        const z0 = setProp(next['CNZ-07'], 'intersection', '0 ships (cleared)')
        next['CNZ-07'] = {
          ...z0.updated,
          subtitle: 'Route avoided',
          status: 'Cleared',
          statusTone: 'resolved',
          story: 'Because the cargo switched to air freight, it is no longer passing through this danger zone.',
        }
        if (z0.mutation) mutations.push(z0.mutation)
        impactedObjectIds.push('CNZ-07')
        impactedLinkIds.push('lnk-shp-cnz')
        nextLinks = nextLinks.map((l) =>
          l.id === 'lnk-shp-cnz' ? { ...l, active: false, label: 'avoided' } : l
        )
      }

      return {
        nextObjects: next,
        nextLinks,
        mutations,
        impactedObjectIds,
        impactedLinkIds,
        headline: 'Cargo moved to Air Freight — arrives Dec 26',
        summary: 'Saved $35,000 late fee and automatically updated Order #8841 and Nordic Aero.',
        functionCall: 'calculateAirRoute(Ship Meridian, Order #8841, Nordic Aero)',
      }
    },
  },
  {
    id: 'swap_backup_supplier',
    actionTypeId: 'Action: Switch Supplier',
    label: 'Switch to Harbor Parts',
    ownerObjectId: 'SUP-108',
    targetTypes: ['Supplier', 'Material', 'SanctionedEntity', 'ComplianceHold'],
    lensAvailability: 'both',
    functionName: 'switchVendor',
    functionSnippet: `function switchVendor(part, oldVendor, backup) {
  oldVendor.share = "0%"         // pause Apex Metals
  backup.share = "100%"          // activate Harbor Parts
  part.waitTime = "9 days"       // 5 days faster
  part.cost = "$1,895"
  liftCustomsFreezeIfClear()
}`,
    plainSummary:
      'Stop buying from Apex Metals and move 100% of orders to our backup vendor Harbor Parts. Faster delivery (9d vs 14d), $55 more per part — and removes any blacklist risk.',
    preconditionPlain: 'Harbor Parts must be pre-approved and clear of restrictions.',
    isCompleted: (objects) =>
      objects['SUP-214'].properties.find((p) => p.key === 'allocation')?.value === '100%',
    previewImpact: (_objects, lens) => {
      const items: ActionPreviewItem[] = [
        { objectId: 'SUP-108', objectTitle: 'Apex Metals', summary: 'Supply drops from 100% → 0% (paused)' },
        { objectId: 'SUP-214', objectTitle: 'Harbor Parts', summary: 'Supply jumps from 0% → 100% (main)' },
        { objectId: 'MAT-TI90', objectTitle: 'Actuator Parts', summary: 'Wait shrinks 14d → 9d ($1,895 each)' },
      ]
      if (lens === 'crisis') {
        items.push({ objectId: 'SAN-302', objectTitle: 'Flagged Owner', summary: 'Cut off from our supply chain' })
        items.push({ objectId: 'HLD-910', objectTitle: 'Customs Freeze', summary: 'Automatically unlocked!' })
      }
      return items
    },
    execute: (objects, links, lens) => {
      const next = { ...objects }
      const mutations: PropertyMutation[] = []

      const a0 = setProp(next['SUP-108'], 'allocation', '0%')
      const a1 = setProp(a0.updated, 'status', 'PAUSED')
      next['SUP-108'] = {
        ...a1.updated,
        subtitle: 'Paused · 0% share',
        status: 'Paused',
        statusTone: 'neutral',
        story: 'Orders to Apex Metals have been paused.',
      }
      ;[a0, a1].forEach((r) => r.mutation && mutations.push(r.mutation))

      const b0 = setProp(next['SUP-214'], 'allocation', '100%')
      const b1 = setProp(b0.updated, 'status', 'MAIN VENDOR')
      next['SUP-214'] = {
        ...b1.updated,
        subtitle: 'Main vendor · 9d wait',
        status: 'Supplies 100%',
        statusTone: 'resolved',
        story: 'Harbor Parts is now our active vendor, cutting restock time down to 9 days.',
      }
      ;[b0, b1].forEach((r) => r.mutation && mutations.push(r.mutation))

      const m0 = setProp(next['MAT-TI90'], 'active_source', 'Harbor Parts')
      const m1 = setProp(m0.updated, 'lead_time', '9 days')
      const m2 = setProp(m1.updated, 'unit_cost', '$1,895')
      next['MAT-TI90'] = {
        ...m2.updated,
        subtitle: '420 in stock · 9d wait',
        status: 'Faster (9d)',
        statusTone: 'resolved',
        story: 'Actuator Parts now come from Harbor Parts in 9 days instead of 14.',
      }
      ;[m0, m1, m2].forEach((r) => r.mutation && mutations.push(r.mutation))

      const nextLinks = links.map((l) => {
        if (l.id === 'lnk-sup108-mat') return { ...l, active: false, label: 'paused' }
        if (l.id === 'lnk-sup214-mat') return { ...l, active: true, label: 'supplies' }
        if (lens === 'crisis' && (l.id === 'lnk-san-hld' || l.id === 'lnk-shp-hld' || l.id === 'lnk-ord-hld')) {
          return { ...l, active: false, label: 'cleared' }
        }
        return l
      })

      const impactedObjectIds = ['SUP-108', 'SUP-214', 'MAT-TI90']
      const impactedLinkIds = ['lnk-sup108-mat', 'lnk-sup214-mat']

      if (lens === 'crisis') {
        const s0 = setProp(next['SAN-302'], 'exposure', 'CUT OFF')
        next['SAN-302'] = {
          ...s0.updated,
          subtitle: 'No longer linked',
          status: 'Cut off ✓',
          statusTone: 'resolved',
          story: 'Because we paused Apex Metals, this blacklisted owner no longer touches our order.',
        }
        if (s0.mutation) mutations.push(s0.mutation)

        const h0 = setProp(next['HLD-910'], 'status', 'CLEARED')
        next['HLD-910'] = {
          ...h0.updated,
          subtitle: 'Order released',
          status: 'Released ✓',
          statusTone: 'resolved',
          story: 'Customs confirmed we dropped the flagged supplier and lifted the freeze!',
        }
        if (h0.mutation) mutations.push(h0.mutation)

        const shpStatus = next['SHP-4402'].properties.find((p) => p.key === 'status')?.value
        if (shpStatus === 'RE-ROUTED') {
          const o0 = setProp(next['ORD-8841'], 'status', 'ON TRACK')
          next['ORD-8841'] = { ...o0.updated, status: 'On track', statusTone: 'resolved' }
          if (o0.mutation) mutations.push(o0.mutation)
        }
        impactedObjectIds.push('SAN-302', 'HLD-910')
        impactedLinkIds.push('lnk-san-sup108', 'lnk-san-hld', 'lnk-shp-hld', 'lnk-ord-hld')
      }

      return {
        nextObjects: next,
        nextLinks,
        mutations,
        impactedObjectIds,
        impactedLinkIds,
        headline: 'Switched supplier to Harbor Parts (9-day wait)',
        summary:
          lens === 'crisis'
            ? 'Paused Apex Metals, cut off Flagged Owner, and automatically released the Customs Freeze.'
            : 'Wait time dropped from 14 days to 9 days across connected parts.',
        functionCall: 'switchVendor(Actuator Parts, Apex Metals, Harbor Parts)',
      }
    },
  },
  {
    id: 'rebalance_cnc_schedule',
    actionTypeId: 'Action: Balance Machine Load',
    label: 'Ease Machine Workload',
    ownerObjectId: 'EQP-CNC7',
    targetTypes: ['Equipment', 'Factory'],
    lensAvailability: 'both',
    functionName: 'spreadMachineLoad',
    functionSnippet: `function spreadMachineLoad(machine, factory) {
  machine.load = "71%"           // cooler & safer
  machine.nextCheckup = "34 days"
  factory.busy = "79%"
  factory.readyDate = "Dec 24"
}`,
    plainSummary:
      'Move some jobs off overworked Cutting Machine #7 onto spare machines so it won’t break down. Finishes the factory batch 2 days earlier.',
    preconditionPlain: 'Runs when machine workload is over 85%.',
    isCompleted: (objects) =>
      objects['EQP-CNC7'].properties.find((p) => p.key === 'status')?.value === 'HEALTHY',
    previewImpact: () => [
      { objectId: 'EQP-CNC7', objectTitle: 'Cutting Machine #7', summary: 'Load drops 92% → 71% (safe zone)' },
      { objectId: 'FAC-HAM', objectTitle: 'Hamburg Plant', summary: 'Ready date moves up to Dec 24' },
    ],
    execute: (objects, links) => {
      const next = { ...objects }
      const mutations: PropertyMutation[] = []

      const e0 = setProp(next['EQP-CNC7'], 'load_pct', '71%')
      const e1 = setProp(e0.updated, 'next_maint', 'In 34 days')
      const e2 = setProp(e1.updated, 'status', 'HEALTHY')
      next['EQP-CNC7'] = {
        ...e2.updated,
        subtitle: 'Healthy · 71% load',
        status: 'Balanced 71%',
        statusTone: 'resolved',
        story: 'Workload is balanced safely across the floor, buying 16 extra days before maintenance.',
      }
      ;[e0, e1, e2].forEach((r) => r.mutation && mutations.push(r.mutation))

      const f0 = setProp(next['FAC-HAM'], 'utilization', '79%')
      const f1 = setProp(f0.updated, 'readiness_date', 'Dec 24')
      next['FAC-HAM'] = {
        ...f1.updated,
        subtitle: '79% busy · Ready Dec 24',
        status: 'Balanced (79%)',
        statusTone: 'resolved',
        story: 'Hamburg Plant is running comfortably and will finish the batch by Dec 24.',
      }
      ;[f0, f1].forEach((r) => r.mutation && mutations.push(r.mutation))

      return {
        nextObjects: next,
        nextLinks: links.slice(),
        mutations,
        impactedObjectIds: ['EQP-CNC7', 'FAC-HAM'],
        impactedLinkIds: ['lnk-fac-eqp'],
        headline: 'Balanced Cutting Machine #7 down to 71%',
        summary: 'Prevented breakdown risk and moved factory completion up to Dec 24.',
        functionCall: 'spreadMachineLoad(Cutting Machine #7, Hamburg Plant)',
      }
    },
  },
  {
    id: 'expedite_order',
    actionTypeId: 'Action: Rush Order',
    label: 'Rush This Order',
    ownerObjectId: 'ORD-8841',
    targetTypes: ['Order', 'Material', 'Factory', 'Customer'],
    lensAvailability: 'both',
    functionName: 'rushOrder',
    functionSnippet: `function rushOrder(order, parts, factory) {
  order.priority = "URGENT"
  parts.stock -= 180             // reserve for Nordic
  factory.shift = "Extra Shift"
}`,
    plainSummary:
      'Set aside 180 Actuator Parts exclusively for Order #8841 and add an extra shift at Hamburg Plant so nothing else can steal them.',
    preconditionPlain: 'Needs at least 180 parts available in stock.',
    isCompleted: (objects) =>
      objects['ORD-8841'].properties.find((p) => p.key === 'priority')?.value === 'URGENT',
    previewImpact: () => [
      { objectId: 'ORD-8841', objectTitle: 'Order #8841', summary: 'Marked URGENT priority' },
      { objectId: 'MAT-TI90', objectTitle: 'Actuator Parts', summary: '420 → 240 left (180 reserved)' },
      { objectId: 'FAC-HAM', objectTitle: 'Hamburg Plant', summary: 'Adds Extra Shift' },
    ],
    execute: (objects, links) => {
      const next = { ...objects }
      const mutations: PropertyMutation[] = []

      const o0 = setProp(next['ORD-8841'], 'priority', 'URGENT')
      next['ORD-8841'] = { ...o0.updated }
      if (o0.mutation) mutations.push(o0.mutation)

      const m0 = setProp(next['MAT-TI90'], 'stock_units', '240 units')
      next['MAT-TI90'] = { ...m0.updated, subtitle: '240 free · 180 reserved' }
      if (m0.mutation) mutations.push(m0.mutation)

      const f0 = setProp(next['FAC-HAM'], 'shift_mode', 'Extra Shift')
      next['FAC-HAM'] = { ...f0.updated }
      if (f0.mutation) mutations.push(f0.mutation)

      return {
        nextObjects: next,
        nextLinks: links.slice(),
        mutations,
        impactedObjectIds: ['ORD-8841', 'MAT-TI90', 'FAC-HAM'],
        impactedLinkIds: ['lnk-mat-fac', 'lnk-fac-ord'],
        headline: 'Reserved 180 parts and added an extra shift for Order #8841',
        summary: 'Nordic Aero’s build is now protected with dedicated stock and labor.',
        functionCall: 'rushOrder(Order #8841, Actuator Parts, Hamburg Plant)',
      }
    },
  },
  {
    id: 'lift_compliance_hold',
    actionTypeId: 'Action: Lift Customs Freeze',
    label: 'Release Customs Freeze',
    ownerObjectId: 'HLD-910',
    targetTypes: ['ComplianceHold'],
    lensAvailability: 'crisis',
    functionName: 'checkAndLiftFreeze',
    functionSnippet: `function checkAndLiftFreeze(hold, apexMetals) {
  if (apexMetals.share !== "0%") {
    throw "Blocked! Switch supplier first."
  }
  hold.status = "CLEARED"
}`,
    plainSummary:
      'Built-in safety rule: refuses to unlock customs until you have stopped buying from the flagged vendor (Apex Metals).',
    preconditionPlain: 'Apex Metals supply share must be 0% first.',
    blockedReason: (objects) => {
      const share = objects['SUP-108'].properties.find((p) => p.key === 'allocation')?.value
      const status = objects['HLD-910'].properties.find((p) => p.key === 'status')?.value
      if (status === 'CLEARED') return null
      if (share !== '0%') {
        return 'Safety rule stopped this! You are still buying from Apex Metals (partially owned by Flagged Owner). Click "Switch to Harbor Parts" first.'
      }
      return null
    },
    isCompleted: (objects) =>
      objects['HLD-910'].properties.find((p) => p.key === 'status')?.value === 'CLEARED',
    previewImpact: () => [
      { objectId: 'HLD-910', objectTitle: 'Customs Freeze', summary: 'Changes from Frozen → Released' },
    ],
    execute: (objects, links) => {
      const next = { ...objects }
      const mutations: PropertyMutation[] = []
      const h0 = setProp(next['HLD-910'], 'status', 'CLEARED')
      next['HLD-910'] = { ...h0.updated, status: 'Released ✓', statusTone: 'resolved' }
      if (h0.mutation) mutations.push(h0.mutation)
      const nextLinks = links.map((l) =>
        l.id === 'lnk-shp-hld' || l.id === 'lnk-ord-hld' ? { ...l, active: false, label: 'cleared' } : l
      )
      return {
        nextObjects: next,
        nextLinks,
        mutations,
        impactedObjectIds: ['HLD-910'],
        impactedLinkIds: ['lnk-shp-hld', 'lnk-ord-hld'],
        headline: 'Customs Freeze lifted',
        summary: 'Safety check passed — order is free to clear port.',
        functionCall: 'checkAndLiftFreeze(Customs Freeze, Apex Metals)',
      }
    },
  },
]

export const DIGITAL_TWIN_VS_ONTOLOGY = [
  {
    topic: 'Think of it like…',
    twin: 'A 3D security camera or Google Earth. Great for watching what’s happening.',
    ontology: 'Google Maps + Uber. Shows what’s happening AND lets you act on it.',
  },
  {
    topic: 'When something breaks…',
    twin: 'It flashes red so a human has to email 4 teams and update spreadsheets.',
    ontology: 'You press one button. Built-in rules update every connected card at once.',
  },
  {
    topic: 'When rules change…',
    twin: 'It still shows the same static picture of buildings and trucks.',
    ontology: 'You flip the lens — new dangers and safety stops instantly appear.',
  },
]
