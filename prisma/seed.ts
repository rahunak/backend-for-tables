import { PrismaClient, ColumnType } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { logger } from '../src/lib/logger';
import { uuidv7 } from 'uuidv7';

const connectionString = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/game_tables?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  logger.info('🌱 Starting database seeding with UUID v7...');

  logger.info('🧹 Cleaning database...');
  await prisma.cell.deleteMany({});
  await prisma.row.deleteMany({});
  await prisma.column.deleteMany({});
  await prisma.table.deleteMany({});
  logger.info('✅ Database cleaned');

  logger.info('📊 Seeding Tables...');

  const battlePassTable = await prisma.table.create({
    data: {
      id: uuidv7(),
      name: 'Battle Pass Rewards',
      slug: 'battle-pass-rewards',
    },
  });
  logger.info(`✅ Created table: ${battlePassTable.name} (${battlePassTable.id})`);

  const unitStatsTable = await prisma.table.create({
    data: {
      id: uuidv7(),
      name: 'Unit Statistics',
      slug: 'unit-statistics',
    },
  });
  logger.info(`✅ Created table: ${unitStatsTable.name} (${unitStatsTable.id})`);

  logger.info('📋 Seeding Columns for Battle Pass Rewards...');

  const bpColumns = await Promise.all([
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: battlePassTable.id,
        key: 'item_id',
        name: 'Item ID',
        type: ColumnType.string,
        isRequired: true,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: battlePassTable.id,
        key: 'rarity',
        name: 'Rarity',
        type: ColumnType.enum,
        isRequired: true,
        enumValues: ['Common', 'Rare', 'Legendary'],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: battlePassTable.id,
        key: 'unlock_level',
        name: 'Unlock Level',
        type: ColumnType.number,
        isRequired: true,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: battlePassTable.id,
        key: 'is_active',
        name: 'Is Active',
        type: ColumnType.string,
        isRequired: true,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: battlePassTable.id,
        key: 'metadata',
        name: 'Metadata',
        type: ColumnType.object,
        isRequired: false,
        enumValues: [],
      },
    }),
  ]);
  logger.info(`✅ Created ${bpColumns.length} columns for Battle Pass Rewards`);

  logger.info('📋 Seeding Columns for Unit Statistics...');

  const unitColumns = await Promise.all([
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: unitStatsTable.id,
        key: 'unit_type',
        name: 'Unit Type',
        type: ColumnType.string,
        isRequired: true,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: unitStatsTable.id,
        key: 'base_hp',
        name: 'Base HP',
        type: ColumnType.number,
        isRequired: true,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: unitStatsTable.id,
        key: 'attack_speed',
        name: 'Attack Speed',
        type: ColumnType.number,
        isRequired: true,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: unitStatsTable.id,
        key: 'tags',
        name: 'Tags',
        type: ColumnType.array,
        isRequired: false,
        enumValues: [],
      },
    }),
    prisma.column.create({
      data: {
        id: uuidv7(),
        tableId: unitStatsTable.id,
        key: 'last_balanced_at',
        name: 'Last Balanced At',
        type: ColumnType.timestamp,
        isRequired: false,
        enumValues: [],
      },
    }),
  ]);
  logger.info(`✅ Created ${unitColumns.length} columns for Unit Statistics`);

  logger.info('🎁 Seeding Rows and Cells for Battle Pass Rewards...');

  const battlePassData = [
    {
      item_id: 'BP_SKIN_001',
      rarity: 'Legendary',
      unlock_level: 100,
      is_active: 'true',
      metadata: { vfx: 'gold_sparkle', animation: 'epic_reveal' },
    },
    {
      item_id: 'BP_EMOTE_042',
      rarity: 'Rare',
      unlock_level: 50,
      is_active: 'true',
      metadata: { vfx: 'blue_glow', duration_ms: 3000 },
    },
    {
      item_id: 'BP_BANNER_015',
      rarity: 'Common',
      unlock_level: 10,
      is_active: 'true',
      metadata: { vfx: 'none', category: 'cosmetic' },
    },
    {
      item_id: 'BP_WEAPON_SKIN_007',
      rarity: 'Legendary',
      unlock_level: 75,
      is_active: 'true',
      metadata: { vfx: 'fire_trail', sound: 'legendary_equip' },
    },
    {
      item_id: 'BP_XP_BOOST_003',
      rarity: 'Rare',
      unlock_level: 25,
      is_active: 'false',
      metadata: { vfx: 'green_pulse', boost_percentage: 50 },
    },
    {
      item_id: 'BP_AVATAR_FRAME_012',
      rarity: 'Common',
      unlock_level: 5,
      is_active: 'true',
      metadata: { vfx: 'subtle_shine', border_color: '#FFD700' },
    },
  ];

  for (const data of battlePassData) {
    const row = await prisma.row.create({
      data: {
        id: uuidv7(),
        tableId: battlePassTable.id,
      },
    });

    await Promise.all(
      bpColumns.map((column) =>
        prisma.cell.create({
          data: {
            id: uuidv7(),
            rowId: row.id,
            columnId: column.id,
            value: data[column.key as keyof typeof data] ?? null,
          },
        })
      )
    );
  }
  logger.info(`✅ Created ${battlePassData.length} rows for Battle Pass Rewards`);

  logger.info('⚔️ Seeding Rows and Cells for Unit Statistics...');

  const unitStatsData = [
    {
      unit_type: 'Archer',
      base_hp: 120,
      attack_speed: 1.5,
      tags: ['ranged', 'light_armor', 'dps'],
      last_balanced_at: '2026-04-15T10:30:00.000Z',
    },
    {
      unit_type: 'Knight',
      base_hp: 350,
      attack_speed: 0.8,
      tags: ['melee', 'heavy_armor', 'tank'],
      last_balanced_at: '2026-04-20T14:15:00.000Z',
    },
    {
      unit_type: 'Mage',
      base_hp: 100,
      attack_speed: 2.0,
      tags: ['ranged', 'magic', 'aoe'],
      last_balanced_at: '2026-05-01T09:00:00.000Z',
    },
    {
      unit_type: 'Dragon',
      base_hp: 800,
      attack_speed: 0.5,
      tags: ['flying', 'legendary', 'boss'],
      last_balanced_at: '2026-03-10T16:45:00.000Z',
    },
    {
      unit_type: 'Assassin',
      base_hp: 150,
      attack_speed: 2.5,
      tags: ['melee', 'stealth', 'critical'],
      last_balanced_at: '2026-04-28T11:20:00.000Z',
    },
    {
      unit_type: 'Healer',
      base_hp: 180,
      attack_speed: 1.2,
      tags: ['support', 'magic', 'healing'],
      last_balanced_at: '2026-04-25T13:30:00.000Z',
    },
    {
      unit_type: 'Berserker',
      base_hp: 280,
      attack_speed: 1.8,
      tags: ['melee', 'medium_armor', 'rage'],
      last_balanced_at: '2026-05-02T08:00:00.000Z',
    },
  ];

  for (const data of unitStatsData) {
    const row = await prisma.row.create({
      data: {
        id: uuidv7(),
        tableId: unitStatsTable.id,
      },
    });

    await Promise.all(
      unitColumns.map((column) =>
        prisma.cell.create({
          data: {
            id: uuidv7(),
            rowId: row.id,
            columnId: column.id,
            value: data[column.key as keyof typeof data] ?? null,
          },
        })
      )
    );
  }
  logger.info(`✅ Created ${unitStatsData.length} rows for Unit Statistics`);

  logger.info('📊 Seeding Summary:');
  logger.info(`  - Tables: 2`);
  logger.info(`  - Columns: ${bpColumns.length + unitColumns.length}`);
  logger.info(`  - Rows: ${battlePassData.length + unitStatsData.length}`);
  logger.info(
    `  - Cells: ${(bpColumns.length * battlePassData.length) + (unitColumns.length * unitStatsData.length)}`
  );
  logger.info('🎉 Seeding complete with UUID v7!');
}

main()
  .catch((error) => {
    logger.error({ error }, '❌ Seeding failed');
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
