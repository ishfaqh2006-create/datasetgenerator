"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import styles from "./page.module.css";

type DataType = "Integer" | "Float" | "Text";

interface ColumnDef {
  name: string;
  type: DataType;
  min?: number;
  max?: number;
  values?: string;
  missing: number;
}

export default function Home() {
  const [columns, setColumns] = useState<ColumnDef[]>([]);
  const [numRows, setNumRows] = useState(1000);
  const [template, setTemplate] = useState("None");
  
  // Builder state
  const [newColName, setNewColName] = useState("");
  const [newColType, setNewColType] = useState<DataType>("Integer");
  const [colMin, setColMin] = useState(0);
  const [colMax, setColMax] = useState(100);
  const [colValues, setColValues] = useState("");
  const [colMissing, setColMissing] = useState(0);

  // Data state
  const [generatedData, setGeneratedData] = useState<any[]>([]);

  const applyTemplate = () => {
    if (template === "E-commerce Sales") {
      setColumns([
        { name: "OrderID", type: "Integer", min: 1000, max: 9999, missing: 0 },
        { name: "Price", type: "Float", min: 10.0, max: 500.0, missing: 2 },
        { name: "Category", type: "Text", values: "Electronics, Clothing, Home, Toys", missing: 5 },
        { name: "Quantity", type: "Integer", min: 1, max: 10, missing: 1 }
      ]);
    } else if (template === "User Profiles") {
      setColumns([
        { name: "UserID", type: "Integer", min: 10000, max: 99999, missing: 0 },
        { name: "Age", type: "Integer", min: 18, max: 65, missing: 1 },
        { name: "Income", type: "Float", min: 30000.0, max: 120000.0, missing: 5 },
        { name: "Role", type: "Text", values: "Admin, User, Guest", missing: 0 }
      ]);
    } else if (template === "Sensor Data") {
      setColumns([
        { name: "SensorID", type: "Text", values: "S1, S2, S3, S4", missing: 0 },
        { name: "Temperature", type: "Float", min: -20.0, max: 50.0, missing: 1 },
        { name: "Humidity", type: "Float", min: 0.0, max: 100.0, missing: 1 },
        { name: "Status", type: "Text", values: "Normal, Warning, Critical", missing: 0 }
      ]);
    }
    setGeneratedData([]);
  };

  const addColumn = () => {
    if (!newColName) return alert("Please enter a column name.");
    
    const newCol: ColumnDef = {
      name: newColName,
      type: newColType,
      missing: colMissing,
    };

    if (newColType === "Integer" || newColType === "Float") {
      newCol.min = Number(colMin);
      newCol.max = Number(colMax);
    } else {
      newCol.values = colValues;
    }

    setColumns([...columns, newCol]);
    setNewColName("");
    setGeneratedData([]);
  };

  const removeColumn = (index: number) => {
    const newCols = [...columns];
    newCols.splice(index, 1);
    setColumns(newCols);
    setGeneratedData([]);
  };

  const generateDataset = () => {
    if (columns.length === 0) return alert("Please add at least one column.");
    
    const data: any[] = [];
    for (let i = 0; i < numRows; i++) {
      const row: any = {};
      columns.forEach(col => {
        // Missing value simulation
        if (Math.random() * 100 < col.missing) {
          row[col.name] = null;
          return;
        }

        if (col.type === "Integer") {
          const min = col.min || 0;
          const max = col.max || 100;
          row[col.name] = Math.floor(Math.random() * (max - min + 1)) + min;
        } else if (col.type === "Float") {
          const min = col.min || 0;
          const max = col.max || 100;
          row[col.name] = Number((Math.random() * (max - min) + min).toFixed(2));
        } else if (col.type === "Text") {
          const opts = col.values ? col.values.split(",").map(s => s.trim()).filter(s => s) : ["Unknown"];
          if (opts.length === 0) opts.push("Unknown");
          row[col.name] = opts[Math.floor(Math.random() * opts.length)];
        }
      });
      data.push(row);
    }
    setGeneratedData(data);
  };

  const downloadCSV = () => {
    if (generatedData.length === 0) return;
    
    const headers = columns.map(c => c.name).join(",");
    const rows = generatedData.map(row => 
      columns.map(c => {
        let val = row[c.name];
        if (val === null || val === undefined) return "";
        // Wrap text in quotes if it contains commas
        if (typeof val === "string" && val.includes(",")) return `"${val}"`;
        return val;
      }).join(",")
    );
    
    const csvContent = [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "dataset.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadExcel = () => {
    if (generatedData.length === 0) return;
    const worksheet = XLSX.utils.json_to_sheet(generatedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Dataset");
    XLSX.writeFile(workbook, "dataset.xlsx");
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>🚀 Advanced Dataset Generator</h1>
        <p className={styles.subtitle}>Generate custom datasets with full control over structure, data types, and value ranges.</p>
      </header>

      <div className={styles.layout}>
        {/* Sidebar */}
        <aside className={styles.card}>
          <h2 className={styles.cardTitle}>⚙️ Configuration</h2>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Smart Suggestions</label>
            <select 
              className={styles.select} 
              value={template} 
              onChange={e => setTemplate(e.target.value)}
            >
              <option value="None">None</option>
              <option value="E-commerce Sales">E-commerce Sales</option>
              <option value="User Profiles">User Profiles</option>
              <option value="Sensor Data">Sensor Data</option>
            </select>
          </div>
          
          <button className={styles.button} onClick={applyTemplate} style={{ marginBottom: '1.5rem' }}>
            Apply Template
          </button>
          
          <div className={styles.divider}></div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Number of Rows</label>
            <input 
              type="number" 
              className={styles.input} 
              value={numRows} 
              onChange={e => setNumRows(Number(e.target.value))}
              min={1}
            />
          </div>
          
          <div className={styles.divider}></div>
          
          <button className={styles.button} onClick={generateDataset} disabled={columns.length === 0}>
            🚀 Generate Dataset
          </button>
        </aside>

        {/* Main Area */}
        <main>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>🛠️ Dataset Structure</h2>
            
            <div className={styles.columnBuilderRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Column Name</label>
                <input 
                  type="text" 
                  className={styles.input} 
                  placeholder="e.g. Age"
                  value={newColName}
                  onChange={e => setNewColName(e.target.value)}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Data Type</label>
                <select 
                  className={styles.select}
                  value={newColType}
                  onChange={e => setNewColType(e.target.value as DataType)}
                >
                  <option value="Integer">Integer</option>
                  <option value="Float">Float</option>
                  <option value="Text">Text</option>
                </select>
              </div>
              
              {newColType === "Text" ? (
                <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                  <label className={styles.label}>Values (comma separated)</label>
                  <input 
                    type="text" 
                    className={styles.input}
                    placeholder="e.g. A, B, C"
                    value={colValues}
                    onChange={e => setColValues(e.target.value)}
                  />
                </div>
              ) : (
                <>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Min</label>
                    <input 
                      type="number" 
                      className={styles.input}
                      value={colMin}
                      onChange={e => setColMin(Number(e.target.value))}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Max</label>
                    <input 
                      type="number" 
                      className={styles.input}
                      value={colMax}
                      onChange={e => setColMax(Number(e.target.value))}
                    />
                  </div>
                </>
              )}
              
              <div className={styles.formGroup}>
                <label className={styles.label}>% Missing</label>
                <input 
                  type="number" 
                  className={styles.input}
                  min={0} max={100}
                  value={colMissing}
                  onChange={e => setColMissing(Number(e.target.value))}
                />
              </div>
            </div>
            
            <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={addColumn} style={{ marginTop: '1rem' }}>
              ➕ Add Column
            </button>

            {columns.length > 0 && (
              <div className={styles.columnList}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Current Columns ({columns.length})</h3>
                {columns.map((col, idx) => (
                  <div key={idx} className={styles.columnItem}>
                    <div className={styles.columnItemInfo}>
                      <strong>{col.name}</strong>
                      <span className={styles.badge}>{col.type}</span>
                      {col.type === 'Text' 
                        ? <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Values: {col.values || 'Unknown'}</span>
                        : <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Range: [{col.min}, {col.max}]</span>
                      }
                      {col.missing > 0 && <span style={{ fontSize: '0.85rem', color: '#ef4444' }}>{col.missing}% missing</span>}
                    </div>
                    <button className={styles.buttonDanger} onClick={() => removeColumn(idx)} style={{ padding: '0.5rem 1rem', width: 'auto' }}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {generatedData.length > 0 && (
            <section className={styles.card} style={{ marginTop: '2rem' }}>
              <h2 className={styles.cardTitle}>📊 Data Preview</h2>
              <p className={styles.label}>Showing top 100 rows</p>
              
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {columns.map(c => <th key={c.name}>{c.name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {generatedData.slice(0, 100).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {columns.map(c => (
                          <td key={c.name}>{row[c.name] === null ? <span style={{ color: '#ef4444' }}>NaN</span> : String(row[c.name])}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.exportButtons}>
                <button className={styles.button} onClick={downloadCSV}>
                  💾 Download CSV
                </button>
                <button className={`${styles.button} ${styles.buttonSecondary}`} onClick={downloadExcel}>
                  💾 Download Excel
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
