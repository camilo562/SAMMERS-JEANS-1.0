import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://easjvxuqyoumawiijivf.supabase.co'
const supabaseKey = 'sb_publishable_6TYfFja3D9cbIFKjCGJ5xw_ZMuYy3Um'
const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, estado, wompi_referencia, wompi_transaction_id, created_at')
    .order('created_at', { ascending: false })
    .limit(10)

  if (error) {
    console.error('Error fetching pedidos:', error)
  } else {
    console.log('Últimos 10 pedidos:')
    console.table(data)
  }
}

run()
