import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { categorizeCandidate } from '@/lib/categorization';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const archetype = searchParams.get('archetype');
    const limit = searchParams.get('limit');
    
    // Read the CSV file
    const csvPath = path.join(process.cwd(), 'public', 'instrumental_performance_analysis.csv');
    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    
    // Parse CSV
    let records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true
    });
    
    // Add categorization to each record
    records = records.map((record: any) => {
      const metrics = {
        integration: parseFloat(record.integration) || 0,
        differentiation: parseFloat(record.differentiation) || 0,
        resilience: parseFloat(record.resilience) || 0,
        depth: parseFloat(record.depth) || 0,
        collaboration: parseFloat(record.collaboration) || 0,
        instrumental_performance: parseFloat(record.instrumental_performance) || 0,
        recognition_score: parseFloat(record.cluster_recognition) || 0,
        modifiers: record.modifiers ? record.modifiers.split(',').map((m: string) => m.trim()) : []
      };
      
      const categorization = categorizeCandidate(metrics);
      
      return {
        ...record,
        category: categorization.primary,
        archetype: categorization.archetype,
        strengths: categorization.strengths,
        development_areas: categorization.development_areas,
        modifier_profile: categorization.modifier_profile
      };
    });
    
    // Filter if category specified
    if (category) {
      records = records.filter((r: any) => r.category === category);
    }
    
    if (archetype) {
      records = records.filter((r: any) => r.archetype === archetype);
    }
    
    // Limit if specified
    if (limit) {
      records = records.slice(0, parseInt(limit));
    }
    
    return NextResponse.json(records);
  } catch (error) {
    console.error('Error reading performance data:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}