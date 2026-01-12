
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qimtehpdnqohvmzoghpm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpbXRlaHBkbnFvaHZtem9naHBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjQ5NTEsImV4cCI6MjA3OTgwMDk1MX0.bsH51QQTflJGZNtaXSpaSVXPMWzmTa4rQSw8HMXRhlo'

const supabase = createClient(supabaseUrl, supabaseKey)

async function inspect() {
    console.log('Inspecting table: images')
    const { data, error } = await supabase
        .from('images')
        .select('*')
        .limit(5)

    if (error) {
        console.error('Error connecting to images table:', error)
    } else {
        console.log('--- Database Records ---')
        data.forEach((row, i) => {
            console.log(`[${i}] Name: ${row.name}, URL: ${row.url}`)
        })
        console.log('------------------------')


        console.log('\n--- Storage Info ---')

        // Check 'gallery' bucket
        console.log('Checking bucket: gallery')
        const { data: galleryFiles, error: galleryError } = await supabase.storage.from('gallery').list()
        if (galleryError) console.error('Error listing gallery:', galleryError)
        else {
            console.log('Files in gallery root:', galleryFiles.map(f => f.name))
        }

        console.log('Checking bucket: gallery/other')
        const { data: galleryOtherFiles, error: galleryOtherError } = await supabase.storage.from('gallery').list('other')
        if (galleryOtherError) console.error('Error listing gallery/other:', galleryOtherError)
        else {
            console.log('Files in gallery/other:', galleryOtherFiles.map(f => f.name))
        }

        // Check 'images' bucket

        console.log('\nChecking bucket: images')
        const { data: imagesFiles, error: imagesError } = await supabase.storage.from('images').list()
        if (imagesError) console.error('Error listing images:', imagesError)
        else {
            console.log('Files in images:', imagesFiles.map(f => f.name))
        }
    }
}

inspect()
