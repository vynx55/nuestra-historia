import { createClient } from '@supabase/supabase-js'

// Estos datos los sacas de Supabase: Project Settings > API
const supabaseUrl = 'https://pmkwqtgvsyxehnifmend.supabase.co'
const supabaseKey = 'sb_publishable_DvZpPT8LKGLgsUjYm6nbSQ_dWrpCCQf'

export const supabase = createClient(supabaseUrl, supabaseKey)