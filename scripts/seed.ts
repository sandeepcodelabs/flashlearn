import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'
import * as dotenv from 'dotenv'

// Load .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

// Admin client — bypasses RLS
const supabase = createClient(supabaseUrl, serviceRoleKey)

interface Card {
  question: string
  answer: string
}

interface CategoryInput {
  name: string
  description: string
  icon: string
  is_premium: boolean
  cards: Card[]
}

interface SeedFile {
  categories: CategoryInput[]
}

async function seed(jsonFilePath: string) {
  const absPath = path.resolve(process.cwd(), jsonFilePath)

  if (!fs.existsSync(absPath)) {
    console.error(`❌ File not found: ${absPath}`)
    process.exit(1)
  }

  const raw = fs.readFileSync(absPath, 'utf-8')
  const data: SeedFile = JSON.parse(raw)

  if (!data.categories || !Array.isArray(data.categories)) {
    console.error('❌ JSON must have a "categories" array at the top level')
    process.exit(1)
  }

  console.log(`\n🌱 Seeding ${data.categories.length} categories...\n`)

  for (const cat of data.categories) {
    // Check if category already exists by name
    const { data: existing } = await supabase
      .from('categories')
      .select('id')
      .eq('name', cat.name)
      .single()

    let categoryId: string

    if (existing) {
      // Update existing category
      const { error: updateError } = await supabase
        .from('categories')
        .update({
          description: cat.description,
          icon: cat.icon,
          is_premium: cat.is_premium,
        })
        .eq('id', existing.id)

      if (updateError) {
        console.error(`❌ Failed to update category "${cat.name}":`, updateError.message)
        process.exit(1)
      }
      categoryId = existing.id
    } else {
      // Insert new category
      const { data: inserted, error: insertError } = await supabase
        .from('categories')
        .insert({
          name: cat.name,
          description: cat.description,
          icon: cat.icon,
          is_premium: cat.is_premium,
        })
        .select('id')
        .single()

      if (insertError || !inserted) {
        console.error(`❌ Failed to insert category "${cat.name}":`, insertError?.message)
        process.exit(1)
      }
      categoryId = inserted.id
    }

    // Delete existing cards for this category before re-inserting
    const { error: deleteError } = await supabase
      .from('cards')
      .delete()
      .eq('category_id', categoryId)

    if (deleteError) {
      console.error(`❌ Failed to clear cards for "${cat.name}":`, deleteError.message)
      process.exit(1)
    }

    // Insert all cards
    const cardRows = cat.cards.map((c) => ({
      category_id: categoryId,
      question: c.question,
      answer: c.answer,
    }))

    const { error: cardsError } = await supabase.from('cards').insert(cardRows)

    if (cardsError) {
      console.error(`❌ Failed to insert cards for "${cat.name}":`, cardsError.message)
      process.exit(1)
    }

    console.log(`✅ ${cat.name} — ${cardRows.length} cards inserted`)
  }

  console.log('\n🎉 Seed complete!\n')
}

const jsonArg = process.argv[2]
if (!jsonArg) {
  console.error('Usage: npx ts-node scripts/seed.ts <path-to-json>')
  console.error('Example: npx ts-node scripts/seed.ts data/categories.json')
  process.exit(1)
}

seed(jsonArg).catch((err) => {
  console.error('Unexpected error:', err)
  process.exit(1)
})
