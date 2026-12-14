import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

interface DummyQueryChain {
  select: (...args: unknown[]) => DummyQueryChain
  insert: (...args: unknown[]) => DummyQueryChain
  update: (...args: unknown[]) => DummyQueryChain
  delete: (...args: unknown[]) => DummyQueryChain
  eq: (...args: unknown[]) => DummyQueryChain
  single: () => Promise<{ data: null; error: null }>
  order: (...args: unknown[]) => DummyQueryChain
  then: <TResult>(resolve: (value: { data: never[]; error: null }) => TResult) => TResult
}

interface DummySupabaseClient {
  from: (table: string) => DummyQueryChain
}

// Si no hay variables de supabase válidas, usamos un dummy con métodos encadenables para no romper typescript
export const supabase: SupabaseClient | DummySupabaseClient =
  supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('ypfduxmpahqamwpqsivc')
    ? createClient(supabaseUrl, supabaseAnonKey)
    : {
        from: () => {
          const chain: DummyQueryChain = {
            select: () => chain,
            insert: () => chain,
            update: () => chain,
            delete: () => chain,
            eq: () => chain,
            single: () => Promise.resolve({ data: null, error: null }),
            order: () => chain,
            then: (resolve) => resolve({ data: [], error: null }),
          }
          return chain
        },
      }
