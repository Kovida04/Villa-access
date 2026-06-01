import React, { useState, useEffect } from "react";
import { 
  Search, Braces, ListTodo, Plus, Trash2, Check, AlertCircle, 
  Copy, FileJson, ChevronDown, ChevronRight, CheckSquare
} from "lucide-react";

function JSONEditor({ initialData, onSave, onCancel, title }) {
  const [activeTab, setActiveTab] = useState("visual"); // 'visual' or 'code'
  const [parsedJson, setParsedJson] = useState({});
  const [jsonString, setJsonString] = useState("");
  const [validationError, setValidationError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState({ "": true });
  
  // State for adding a new field
  const [addFieldModal, setAddFieldModal] = useState({
    isOpen: false,
    path: [],
    keyName: "",
    valueType: "string"
  });

  // Sync state with initialData when it changes
  useEffect(() => {
    if (initialData) {
      try {
        const dataObj = typeof initialData === "string" ? JSON.parse(initialData) : initialData;
        setParsedJson(dataObj);
        setJsonString(JSON.stringify(dataObj, null, 2));
        setValidationError(null);
      } catch (e) {
        setValidationError("Invalid data format passed to editor: " + e.message);
      }
    }
  }, [initialData]);

  // Handle visual edits and update both states
  const updateParsedData = (newData) => {
    setParsedJson(newData);
    setJsonString(JSON.stringify(newData, null, 2));
    setValidationError(null);
  };

  // Handle changes in raw text editor
  const handleTextChange = (val) => {
    setJsonString(val);
    try {
      const parsed = JSON.parse(val);
      setParsedJson(parsed);
      setValidationError(null);
    } catch (err) {
      setValidationError(err.message);
    }
  };

  // Format JSON code
  const formatJSON = () => {
    try {
      const parsed = JSON.parse(jsonString);
      setJsonString(JSON.stringify(parsed, null, 2));
      setValidationError(null);
    } catch (err) {
      setValidationError("Cannot format: " + err.message);
    }
  };

  // Minify JSON code
  const minifyJSON = () => {
    try {
      const parsed = JSON.parse(jsonString);
      setJsonString(JSON.stringify(parsed));
      setValidationError(null);
    } catch (err) {
      setValidationError("Cannot minify: " + err.message);
    }
  };

  // Copy to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Switch tabs safely
  const handleTabChange = (tab) => {
    if (tab === "visual" && validationError) {
      alert("Please fix raw JSON syntax errors before switching to visual editor.");
      return;
    }
    setActiveTab(tab);
  };

  // Nested Value Helpers
  const setNestedValue = (obj, path, value) => {
    const newObj = JSON.parse(JSON.stringify(obj));
    let current = newObj;
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]];
    }
    if (path.length > 0) {
      current[path[path.length - 1]] = value;
    } else {
      return value;
    }
    return newObj;
  };

  const deleteNestedKey = (obj, path) => {
    const newObj = JSON.parse(JSON.stringify(obj));
    let current = newObj;
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]];
    }
    if (Array.isArray(current)) {
      current.splice(Number(path[path.length - 1]), 1);
    } else {
      delete current[path[path.length - 1]];
    }
    return newObj;
  };

  const addNestedKey = (obj, path, keyName, valueType) => {
    const newObj = JSON.parse(JSON.stringify(obj));
    let current = newObj;
    for (let i = 0; i < path.length; i++) {
      current = current[path[i]];
    }
    
    let defaultValue = "";
    if (valueType === "number") defaultValue = 0;
    if (valueType === "boolean") defaultValue = false;
    if (valueType === "array") defaultValue = [];
    if (valueType === "object") defaultValue = {};
    
    if (Array.isArray(current)) {
      current.push(defaultValue);
    } else {
      if (!keyName.trim()) return obj;
      current[keyName] = defaultValue;
    }
    return newObj;
  };

  const openAddField = (path, isArray = false) => {
    setAddFieldModal({
      isOpen: true,
      path,
      keyName: "",
      valueType: isArray ? "string" : "string"
    });
  };

  const submitAddField = () => {
    const { path, keyName, valueType } = addFieldModal;
    const isParentArray = Array.isArray(getValueAtPath(parsedJson, path));
    
    if (!isParentArray && !keyName.trim()) {
      alert("Key name cannot be empty.");
      return;
    }
    
    const updated = addNestedKey(parsedJson, path, keyName, valueType);
    updateParsedData(updated);
    setAddFieldModal({ isOpen: false, path: [], keyName: "", valueType: "string" });
  };

  const getValueAtPath = (obj, path) => {
    let current = obj;
    for (let i = 0; i < path.length; i++) {
      if (current === undefined || current === null) return undefined;
      current = current[path[i]];
    }
    return current;
  };

  const toggleExpand = (nodePathStr) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodePathStr]: !prev[nodePathStr]
    }));
  };

  // Render Visual Tree Node
  const renderNode = (key, value, path = []) => {
    const pathStr = path.join(".");
    const isExpanded = expandedNodes[pathStr] !== false;
    const isRoot = path.length === 0;
    
    // Search filtering
    if (!isRoot && searchQuery) {
      const match = key.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    (typeof value === "string" && value.toLowerCase().includes(searchQuery.toLowerCase()));
      // If it's an object/array, we check if children match.
      if (!match && typeof value !== "object") {
        return null;
      }
    }

    if (value === null) {
      return (
        <div key={key} className="json-row">
          <span className="json-key">{key}:</span>
          <span className="json-val-null">null</span>
          <button className="json-btn-delete" onClick={() => updateParsedData(deleteNestedKey(parsedJson, path))}>
            <Trash2 size={14} />
          </button>
        </div>
      );
    }

    if (Array.isArray(value)) {
      return (
        <div key={key} className="json-group-container">
          <div className="json-group-header" onClick={() => toggleExpand(pathStr)}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <span className="json-key font-serif" style={{ fontSize: "1.05rem" }}>{key || "Array"}</span>
              <span className="json-type-badge font-sans">array[{value.length}]</span>
            </div>
            <div className="json-group-actions" onClick={e => e.stopPropagation()}>
              <button className="json-btn-add" title="Add item" onClick={() => openAddField(path, true)}>
                <Plus size={14} /> Add Item
              </button>
              {!isRoot && (
                <button className="json-btn-delete" onClick={() => updateParsedData(deleteNestedKey(parsedJson, path))}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {isExpanded && (
            <div className="json-group-children">
              {value.map((item, idx) => renderNode(idx.toString(), item, [...path, idx]))}
              {value.length === 0 && (
                <div style={{ fontStyle: "italic", color: "var(--text-secondary)", fontSize: "0.85rem", padding: "4px 8px" }}>
                  Empty List
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    if (typeof value === "object") {
      return (
        <div key={key} className="json-group-container">
          <div className="json-group-header" onClick={() => toggleExpand(pathStr)}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <span className="json-key font-serif" style={{ fontSize: "1.05rem" }}>{key || "Root Section"}</span>
              <span className="json-type-badge font-sans">object</span>
            </div>
            <div className="json-group-actions" onClick={e => e.stopPropagation()}>
              <button className="json-btn-add" title="Add field" onClick={() => openAddField(path, false)}>
                <Plus size={14} /> Add Field
              </button>
              {!isRoot && (
                <button className="json-btn-delete" onClick={() => updateParsedData(deleteNestedKey(parsedJson, path))}>
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {isExpanded && (
            <div className="json-group-children">
              {Object.keys(value).map(childKey => renderNode(childKey, value[childKey], [...path, childKey]))}
              {Object.keys(value).length === 0 && (
                <div style={{ fontStyle: "italic", color: "var(--text-secondary)", fontSize: "0.85rem", padding: "4px 8px" }}>
                  Empty Object
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // Leaf nodes (Primitive Values)
    return (
      <div key={key} className="json-row">
        <div className="json-row-left">
          <span className="json-key">{key}:</span>
          {typeof value === "string" && <span className="json-type-indicator">string</span>}
          {typeof value === "number" && <span className="json-type-indicator">number</span>}
          {typeof value === "boolean" && <span className="json-type-indicator">boolean</span>}
        </div>
        
        <div className="json-row-right">
          {typeof value === "boolean" ? (
            <label className="toggle-switch">
              <input 
                type="checkbox" 
                checked={value}
                onChange={(e) => updateParsedData(setNestedValue(parsedJson, path, e.target.checked))}
              />
              <span className="toggle-slider"></span>
            </label>
          ) : typeof value === "number" ? (
            <input 
              type="number" 
              className="json-input"
              value={value}
              onChange={(e) => updateParsedData(setNestedValue(parsedJson, path, Number(e.target.value)))}
            />
          ) : (
            <textarea 
              className="json-input text-area-input"
              rows={Math.min(5, Math.ceil(value.length / 50))}
              value={value}
              onChange={(e) => updateParsedData(setNestedValue(parsedJson, path, e.target.value))}
            />
          )}
          
          <button className="json-btn-delete" title="Delete key" onClick={() => updateParsedData(deleteNestedKey(parsedJson, path))}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  };

  // Generate line numbers for editor
  const lineCount = jsonString.split("\n").length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div className="modern-editor-wrapper">
      {/* Editor Header */}
      <div className="editor-header-bar">
        <div>
          <h4 className="font-serif" style={{ fontSize: "1.25rem", color: "var(--text-color)", textTransform: "uppercase" }}>
            {title || "CMS"} CONTENT EDITOR
          </h4>
          <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
            Configure fields interactively or write raw JSON code.
          </span>
        </div>

        {/* Tab Controls */}
        <div className="editor-tab-pill">
          <button 
            type="button"
            className={`tab-pill-btn ${activeTab === "visual" ? "active" : ""}`}
            onClick={() => handleTabChange("visual")}
          >
            <ListTodo size={14} />
            Visual Form
          </button>
          <button 
            type="button"
            className={`tab-pill-btn ${activeTab === "code" ? "active" : ""}`}
            onClick={() => handleTabChange("code")}
          >
            <Braces size={14} />
            Raw JSON Code
          </button>
        </div>
      </div>

      {/* Search and Helper Tools */}
      <div className="editor-tools-bar">
        {activeTab === "visual" ? (
          <div className="search-bar-inline">
            <Search size={16} className="search-icon-inline" />
            <input 
              type="text" 
              placeholder="Search keys or values..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        ) : (
          <div className="code-editor-tools">
            <button type="button" className="btn-tool" onClick={formatJSON}>
              <FileJson size={14} /> Format
            </button>
            <button type="button" className="btn-tool" onClick={minifyJSON}>
              Minify
            </button>
            <button type="button" className="btn-tool" onClick={copyToClipboard}>
              {copied ? <Check size={14} style={{ color: "var(--secondary-color)" }} /> : <Copy size={14} />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        )}

        <div style={{ display: "flex", gap: "8px" }}>
          <button type="button" className="btn-action-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button 
            type="button"
            className="btn-action-save"
            disabled={validationError !== null}
            onClick={() => onSave(jsonString)}
          >
            <CheckSquare size={14} /> Save Schema
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="editor-body-content">
        {activeTab === "visual" ? (
          <div className="visual-tree-editor">
            {renderNode("", parsedJson)}
          </div>
        ) : (
          <div className="code-editor-container">
            {/* Line numbers column */}
            <div className="code-line-numbers">
              {lineNumbers.map(n => (
                <div key={n} className="line-num">{n}</div>
              ))}
            </div>
            
            {/* Custom textarea */}
            <textarea
              className="code-textarea"
              value={jsonString}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Enter valid JSON here..."
              spellCheck="false"
            />
          </div>
        )}
      </div>

      {/* Footer / Lint errors bar */}
      {validationError && (
        <div className="editor-lint-error">
          <AlertCircle size={16} />
          <span><strong>JSON Syntax Error:</strong> {validationError}</span>
        </div>
      )}

      {/* Add Field Modal */}
      {addFieldModal.isOpen && (
        <div className="inline-modal-overlay">
          <div className="inline-modal-card">
            <h5 className="font-serif">Add New Property</h5>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "12px" }}>
              Define a new field under the selected level.
            </p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {!Array.isArray(getValueAtPath(parsedJson, addFieldModal.path)) && (
                <div className="form-group-inline">
                  <label>Field Name (Key)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. smartLocksModel"
                    value={addFieldModal.keyName}
                    onChange={(e) => setAddFieldModal(prev => ({ ...prev, keyName: e.target.value }))}
                  />
                </div>
              )}
              
              <div className="form-group-inline">
                <label>Data Type</label>
                <select
                  value={addFieldModal.valueType}
                  onChange={(e) => setAddFieldModal(prev => ({ ...prev, valueType: e.target.value }))}
                >
                  <option value="string">Text (String)</option>
                  <option value="number">Number</option>
                  <option value="boolean">Toggle (Boolean)</option>
                  <option value="array">List (Array)</option>
                  <option value="object">Group (Object)</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", marginTop: "12px" }}>
                <button type="button" className="btn-secondary" style={{ padding: "6px 12px", borderRadius: "var(--radius-lg)", fontSize: "0.85rem" }} onClick={() => setAddFieldModal(prev => ({ ...prev, isOpen: false }))}>
                  Cancel
                </button>
                <button type="button" className="btn-primary" style={{ padding: "6px 12px", borderRadius: "var(--radius-lg)", fontSize: "0.85rem" }} onClick={submitAddField}>
                  Create Field
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JSONEditor;
