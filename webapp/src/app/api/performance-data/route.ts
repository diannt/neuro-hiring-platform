import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

export async function GET() {
  try {
    // Read the CSV file
    const csvPath = path.join(process.cwd(), 'public', 'instrumental_performance_analysis.csv');
    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    
    // Parse CSV
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true
    });
    
    // Return top 20 candidates
    const topCandidates = records.slice(0, 20);
    
    return NextResponse.json(topCandidates);
  } catch (error) {
    console.error('Error reading performance data:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}