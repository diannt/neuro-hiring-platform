'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Chart, registerables } from 'chart.js';
import { 
  PerformanceMetrics, 
  psychologicalTargets, 
  performanceFactors,
  generateRadarData,
  getTierFromScore
} from '@/lib/performance-data';

Chart.register(...registerables);

interface PersonaProfileProps {
  candidateData: {
    name: string;
    email: string;
    location: string;
    salary: string;
    performance: PerformanceMetrics;
  };
}

export default function PersonaProfile({ candidateData }: PersonaProfileProps) {
  const networkGraphRef = useRef<SVGSVGElement>(null);
  const radarChartRef = useRef<HTMLCanvasElement>(null);
  const [graphData, setGraphData] = useState<any>(null);

  useEffect(() => {
    // Generate network graph data based on performance metrics
    const generateNetworkData = () => {
      const nodes: any[] = [];
      const links: any[] = [];
      
      // Core performance factors as main nodes
      const coreNodes = [
        { id: 'integration', label: 'Integration', value: candidateData.performance.integration, group: 1 },
        { id: 'differentiation', label: 'Differentiation', value: candidateData.performance.differentiation, group: 2 },
        { id: 'resilience', label: 'Resilience', value: candidateData.performance.resilience, group: 3 },
        { id: 'depth', label: 'Intellectual Depth', value: candidateData.performance.depth, group: 4 },
        { id: 'collaboration', label: 'Collaboration', value: candidateData.performance.collaboration, group: 5 }
      ];

      // Add psychological target nodes for comparison
      const targetNodes = [
        { id: 'target_integration', label: 'Target Integration', value: performanceFactors.cognitive_integration.target, group: 6 },
        { id: 'target_differentiation', label: 'Target Differentiation', value: performanceFactors.structural_differentiation.target, group: 6 },
        { id: 'target_resilience', label: 'Target Resilience', value: performanceFactors.adaptive_resilience.target, group: 6 },
        { id: 'target_depth', label: 'Target Depth', value: performanceFactors.intellectual_depth.target, group: 6 },
        { id: 'target_collaboration', label: 'Target Collaboration', value: performanceFactors.collaborative_balance.target, group: 6 }
      ];

      // Add modifier nodes if present
      const modifierNodes = candidateData.performance.modifiers.map((mod, idx) => ({
        id: `mod_${idx}`,
        label: mod.replace(/_/g, ' '),
        value: 0.5,
        group: 7
      }));

      nodes.push(...coreNodes, ...targetNodes, ...modifierNodes);

      // Create links between actual and target values
      coreNodes.forEach((node, idx) => {
        links.push({
          source: node.id,
          target: targetNodes[idx].id,
          value: Math.abs(node.value - targetNodes[idx].value)
        });
      });

      // Create links between performance factors based on correlation
      const correlations = [
        { source: 'integration', target: 'differentiation', value: 0.3 },
        { source: 'integration', target: 'depth', value: 0.5 },
        { source: 'resilience', target: 'collaboration', value: 0.4 },
        { source: 'depth', target: 'differentiation', value: 0.6 },
        { source: 'resilience', target: 'integration', value: 0.4 }
      ];
      links.push(...correlations);

      // Link modifiers to relevant factors
      modifierNodes.forEach(mod => {
        if (mod.label.includes('focus')) {
          links.push({ source: mod.id, target: 'integration', value: 0.7 });
        }
        if (mod.label.includes('versatil')) {
          links.push({ source: mod.id, target: 'differentiation', value: 0.7 });
        }
        if (mod.label.includes('emotional') || mod.label.includes('stability')) {
          links.push({ source: mod.id, target: 'resilience', value: 0.8 });
        }
        if (mod.label.includes('deep work')) {
          links.push({ source: mod.id, target: 'depth', value: 0.9 });
        }
      });

      return { nodes, links };
    };

    const data = generateNetworkData();
    setGraphData(data);
  }, [candidateData]);

  useEffect(() => {
    if (!graphData || !networkGraphRef.current) return;

    // Clear previous graph
    d3.select(networkGraphRef.current).selectAll('*').remove();

    const width = 800;
    const height = 600;

    const svg = d3.select(networkGraphRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create tooltip
    const tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('padding', '10px')
      .style('background', 'rgba(0, 0, 0, 0.8)')
      .style('color', 'white')
      .style('border-radius', '5px')
      .style('font-size', '12px');

    // Color scale based on group
    const color = d3.scaleOrdinal()
      .domain([1, 2, 3, 4, 5, 6, 7])
      .range(['#2d5986', '#557eaa', '#e8a87c', '#5cb85c', '#f0ad4e', '#d9534f', '#868e96']);

    // Create force simulation with vectors properly sorted
    const simulation = d3.forceSimulation(graphData.nodes)
      .force('link', d3.forceLink(graphData.links)
        .id((d: any) => d.id)
        .distance((d: any) => 100 / (d.value || 1)))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.value * 30 + 10));

    // Create links
    const link = svg.append('g')
      .selectAll('line')
      .data(graphData.links)
      .enter().append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d: any) => Math.sqrt(d.value * 10));

    // Create nodes
    const node = svg.append('g')
      .selectAll('circle')
      .data(graphData.nodes)
      .enter().append('circle')
      .attr('r', (d: any) => Math.max(d.value * 20 + 5, 10))
      .attr('fill', (d: any) => color(d.group))
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any);

    // Add labels
    const label = svg.append('g')
      .selectAll('text')
      .data(graphData.nodes)
      .enter().append('text')
      .text((d: any) => d.label)
      .attr('font-size', 10)
      .attr('dx', 12)
      .attr('dy', 4);

    // Add hover effects
    node.on('mouseover', function(event: any, d: any) {
      tooltip.transition()
        .duration(200)
        .style('opacity', .9);
      tooltip.html(`${d.label}<br/>Value: ${d.value.toFixed(2)}`)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mouseout', function() {
      tooltip.transition()
        .duration(500)
        .style('opacity', 0);
    });

    // Update positions on tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('cx', (d: any) => d.x)
        .attr('cy', (d: any) => d.y);

      label
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => d.y);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      // Cleanup
      d3.select('body').selectAll('.tooltip').remove();
    };
  }, [graphData]);

  useEffect(() => {
    // Create radar chart
    if (!radarChartRef.current) return;

    const ctx = radarChartRef.current.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart if it exists
    const existingChart = Chart.getChart(radarChartRef.current);
    if (existingChart) {
      existingChart.destroy();
    }

    new Chart(ctx, {
      type: 'radar',
      data: generateRadarData(candidateData.performance),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: 'Performance Factors vs Psychological Targets'
          }
        },
        scales: {
          r: {
            angleLines: {
              display: true
            },
            suggestedMin: 0,
            suggestedMax: 1
          }
        }
      }
    });
  }, [candidateData]);

  const tier = getTierFromScore(candidateData.performance.instrumental_performance);

  return (
    <div className="persona-profile">
      <div className="profile-header">
        <h1>{candidateData.name}</h1>
        <div className="profile-info">
          <span className="location">{candidateData.location}</span>
          <span className="salary">{candidateData.salary}</span>
          <span className={`tier tier-${tier.toLowerCase()}`}>{tier} Performer</span>
        </div>
      </div>

      <div className="performance-summary">
        <h2>Performance Summary</h2>
        <div className="metrics-grid">
          <div className="metric">
            <label>Cluster Recognition</label>
            <div className="value">{(candidateData.performance.recognition_score * 100).toFixed(1)}%</div>
          </div>
          <div className="metric">
            <label>Instrumental Performance</label>
            <div className="value">{(candidateData.performance.instrumental_performance * 100).toFixed(1)}%</div>
          </div>
        </div>
      </div>

      <div className="graph-section">
        <h2>Psychological Network Analysis</h2>
        <div className="graph-container">
          <svg ref={networkGraphRef}></svg>
        </div>
        <p className="graph-description">
          Network visualization showing performance factors (blue), psychological targets (red), 
          and performance modifiers (gray). Node size represents value strength, link thickness 
          represents correlation strength.
        </p>
      </div>

      <div className="radar-section">
        <h2>Factor Comparison</h2>
        <div className="chart-container" style={{ height: '400px' }}>
          <canvas ref={radarChartRef}></canvas>
        </div>
      </div>

      <div className="modifiers-section">
        <h2>Performance Modifiers</h2>
        <div className="modifiers-list">
          {candidateData.performance.modifiers.map((mod, idx) => (
            <span key={idx} className="modifier-tag">
              {mod.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      </div>

      <style jsx>{`
        .persona-profile {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .persona-profile h2 {
          color: #333;
          font-weight: bold;
          margin-bottom: 1rem;
        }
        
        .profile-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 2rem;
          border-radius: 8px;
          margin-bottom: 2rem;
        }
        
        .profile-info {
          display: flex;
          gap: 2rem;
          margin-top: 1rem;
        }
        
        .tier {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-weight: bold;
        }
        
        .tier-elite { background: #5cb85c; }
        .tier-strong { background: #557eaa; }
        .tier-developing { background: #f0ad4e; }
        .tier-below { background: #d9534f; }
        
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          margin-top: 1rem;
        }
        
        .metric {
          background: white;
          padding: 1.5rem;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .metric label {
          display: block;
          color: #555;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }
        
        .metric .value {
          font-size: 2rem;
          font-weight: bold;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .graph-container {
          background: white;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          padding: 1rem;
          margin: 1rem 0;
        }
        
        .graph-description {
          color: #333;
          font-size: 0.9rem;
          line-height: 1.5;
          margin-top: 1rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 6px;
        }
        
        .modifiers-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 1rem;
        }
        
        .modifier-tag {
          background: #e8a87c;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          text-transform: capitalize;
        }
      `}</style>
    </div>
  );
}