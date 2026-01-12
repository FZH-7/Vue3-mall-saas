
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qimtehpdnqohvmzoghpm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbXRlaHBkbnFvaHZtem9naHBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjQ5NTEsImV4cCI6MjA3OTgwMDk1MX0.bsH51QQTflJGZNtaXSpaSVXPMWzmTa4rQSw8HMXRhlo'

const supabase = createClient(supabaseUrl, supabaseKey)

async function inspect() {
    console.log('Checking bucket: images (root)')
    const { data: rootFiles, error: rootError } = await supabase.storage.from('images').list()
    if (rootError) console.error('Error listing images root:', rootError)
    else {
        console.log('Files in images root:', rootFiles.map(f => f.name))

        // Check potential subfolders
        const folders = ['goods', 'banner', 'avatar', 'other']
        for (const folder of folders) {
            console.log(`Checking bucket: images/${folder}`)
            const { data, error } = await supabase.storage.from('images').list(folder)
            if (error) console.error(`Error listing images/${folder}:`, error)
            else {
                if (data.length > 0) {
                    console.log(`Files in images/${folder}:`, data.map(f => f.name))
                } else {
                    console.log(`Folder images/${folder} is empty or does not exist`)
                }
            }
        }
    }
}

inspect()
