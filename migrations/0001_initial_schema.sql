-- Business Model Canvas Schema
CREATE TABLE IF NOT EXISTS business_models (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Value Proposition Canvas Schema
CREATE TABLE IF NOT EXISTS value_propositions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_model_id INTEGER,
  name TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_model_id) REFERENCES business_models(id)
);

-- Business Model Canvas Building Blocks
CREATE TABLE IF NOT EXISTS canvas_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  business_model_id INTEGER NOT NULL,
  block_type TEXT NOT NULL, -- 'customer_segments', 'value_propositions', 'channels', etc.
  content TEXT NOT NULL, -- JSON data for each block
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (business_model_id) REFERENCES business_models(id),
  UNIQUE(business_model_id, block_type)
);

-- Value Proposition Canvas Data
CREATE TABLE IF NOT EXISTS value_proposition_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  value_proposition_id INTEGER NOT NULL,
  section_type TEXT NOT NULL, -- 'customer_profile', 'value_map'
  subsection TEXT NOT NULL, -- 'jobs', 'pains', 'gains', 'products_services', 'pain_relievers', 'gain_creators'
  content TEXT NOT NULL, -- JSON array of items
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (value_proposition_id) REFERENCES value_propositions(id),
  UNIQUE(value_proposition_id, section_type, subsection)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_canvas_data_business_model ON canvas_data(business_model_id);
CREATE INDEX IF NOT EXISTS idx_canvas_data_block_type ON canvas_data(block_type);
CREATE INDEX IF NOT EXISTS idx_value_proposition_data_vp_id ON value_proposition_data(value_proposition_id);
CREATE INDEX IF NOT EXISTS idx_value_propositions_business_model ON value_propositions(business_model_id);