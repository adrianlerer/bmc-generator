import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

type Bindings = {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files from public directory
app.use('/static/*', serveStatic({ root: './public' }))

// Business Model Canvas API Routes
app.get('/api/business-models', async (c) => {
  const { DB } = c.env;
  
  try {
    const models = await DB.prepare(`
      SELECT * FROM business_models 
      ORDER BY updated_at DESC
    `).all();
    
    return c.json({ success: true, data: models.results });
  } catch (error) {
    return c.json({ success: false, error: 'Error fetching business models' }, 500);
  }
});

app.get('/api/business-models/:id', async (c) => {
  const { DB } = c.env;
  const id = c.req.param('id');
  
  try {
    // Get business model
    const model = await DB.prepare(`
      SELECT * FROM business_models WHERE id = ?
    `).bind(id).first();
    
    if (!model) {
      return c.json({ success: false, error: 'Business model not found' }, 404);
    }
    
    // Get canvas data
    const canvasData = await DB.prepare(`
      SELECT block_type, content FROM canvas_data 
      WHERE business_model_id = ?
    `).bind(id).all();
    
    // Transform canvas data to object
    const canvas = {};
    canvasData.results.forEach(row => {
      canvas[row.block_type] = JSON.parse(row.content);
    });
    
    return c.json({ 
      success: true, 
      data: { 
        ...model,
        canvas 
      }
    });
  } catch (error) {
    return c.json({ success: false, error: 'Error fetching business model' }, 500);
  }
});

app.post('/api/business-models', async (c) => {
  const { DB } = c.env;
  
  try {
    const { name, description } = await c.req.json();
    
    const result = await DB.prepare(`
      INSERT INTO business_models (name, description) 
      VALUES (?, ?)
    `).bind(name, description).run();
    
    return c.json({ 
      success: true, 
      data: { id: result.meta.last_row_id, name, description }
    });
  } catch (error) {
    return c.json({ success: false, error: 'Error creating business model' }, 500);
  }
});

app.put('/api/business-models/:id', async (c) => {
  const { DB } = c.env;
  const id = c.req.param('id');
  
  try {
    const { name, description, canvas } = await c.req.json();
    
    // Update business model
    await DB.prepare(`
      UPDATE business_models 
      SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).bind(name, description, id).run();
    
    // Update canvas data
    if (canvas) {
      for (const [blockType, content] of Object.entries(canvas)) {
        await DB.prepare(`
          INSERT OR REPLACE INTO canvas_data 
          (business_model_id, block_type, content, updated_at) 
          VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        `).bind(id, blockType, JSON.stringify(content)).run();
      }
    }
    
    return c.json({ success: true, message: 'Business model updated successfully' });
  } catch (error) {
    return c.json({ success: false, error: 'Error updating business model' }, 500);
  }
});

app.delete('/api/business-models/:id', async (c) => {
  const { DB } = c.env;
  const id = c.req.param('id');
  
  try {
    await DB.prepare(`DELETE FROM canvas_data WHERE business_model_id = ?`).bind(id).run();
    await DB.prepare(`DELETE FROM business_models WHERE id = ?`).bind(id).run();
    
    return c.json({ success: true, message: 'Business model deleted successfully' });
  } catch (error) {
    return c.json({ success: false, error: 'Error deleting business model' }, 500);
  }
});

// Value Proposition Canvas API Routes
app.get('/api/value-propositions', async (c) => {
  const { DB } = c.env;
  
  try {
    const vps = await DB.prepare(`
      SELECT vp.*, bm.name as business_model_name 
      FROM value_propositions vp
      LEFT JOIN business_models bm ON vp.business_model_id = bm.id
      ORDER BY vp.updated_at DESC
    `).all();
    
    return c.json({ success: true, data: vps.results });
  } catch (error) {
    return c.json({ success: false, error: 'Error fetching value propositions' }, 500);
  }
});

app.get('/api/value-propositions/:id', async (c) => {
  const { DB } = c.env;
  const id = c.req.param('id');
  
  try {
    // Get value proposition
    const vp = await DB.prepare(`
      SELECT * FROM value_propositions WHERE id = ?
    `).bind(id).first();
    
    if (!vp) {
      return c.json({ success: false, error: 'Value proposition not found' }, 404);
    }
    
    // Get value proposition data
    const vpData = await DB.prepare(`
      SELECT section_type, subsection, content 
      FROM value_proposition_data 
      WHERE value_proposition_id = ?
    `).bind(id).all();
    
    // Transform data to structured object
    const canvas = { customer_profile: {}, value_map: {} };
    vpData.results.forEach(row => {
      if (!canvas[row.section_type]) {
        canvas[row.section_type] = {};
      }
      canvas[row.section_type][row.subsection] = JSON.parse(row.content);
    });
    
    return c.json({ 
      success: true, 
      data: { 
        ...vp,
        canvas 
      }
    });
  } catch (error) {
    return c.json({ success: false, error: 'Error fetching value proposition' }, 500);
  }
});

app.post('/api/value-propositions', async (c) => {
  const { DB } = c.env;
  
  try {
    const { business_model_id, name, description } = await c.req.json();
    
    const result = await DB.prepare(`
      INSERT INTO value_propositions (business_model_id, name, description) 
      VALUES (?, ?, ?)
    `).bind(business_model_id, name, description).run();
    
    return c.json({ 
      success: true, 
      data: { id: result.meta.last_row_id, business_model_id, name, description }
    });
  } catch (error) {
    return c.json({ success: false, error: 'Error creating value proposition' }, 500);
  }
});

app.put('/api/value-propositions/:id', async (c) => {
  const { DB } = c.env;
  const id = c.req.param('id');
  
  try {
    const { name, description, canvas } = await c.req.json();
    
    // Update value proposition
    await DB.prepare(`
      UPDATE value_propositions 
      SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).bind(name, description, id).run();
    
    // Update canvas data
    if (canvas) {
      for (const [sectionType, sections] of Object.entries(canvas)) {
        for (const [subsection, content] of Object.entries(sections)) {
          await DB.prepare(`
            INSERT OR REPLACE INTO value_proposition_data 
            (value_proposition_id, section_type, subsection, content, updated_at) 
            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
          `).bind(id, sectionType, subsection, JSON.stringify(content)).run();
        }
      }
    }
    
    return c.json({ success: true, message: 'Value proposition updated successfully' });
  } catch (error) {
    return c.json({ success: false, error: 'Error updating value proposition' }, 500);
  }
});

// Main application route
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Business Model Canvas Generator</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/jspdf@latest/dist/jspdf.umd.min.js"></script>
        <style>
          .canvas-block {
            min-height: 150px;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            background: #f9fafb;
            transition: all 0.3s ease;
          }
          .canvas-block:hover {
            border-color: #3b82f6;
            background: #eff6ff;
          }
          .canvas-block.active {
            border-color: #3b82f6;
            background: #eff6ff;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          }
          .vp-section {
            min-height: 200px;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            background: #f9fafb;
            transition: all 0.3s ease;
          }
          .vp-section:hover {
            border-color: #10b981;
            background: #ecfdf5;
          }
          .sticky-note {
            background: #fef08a;
            border: 1px solid #eab308;
            border-radius: 4px;
            padding: 8px;
            margin: 4px;
            font-size: 14px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            cursor: pointer;
            transition: all 0.2s ease;
          }
          .sticky-note:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
          }
          .customer-profile { border-color: #f59e0b; }
          .value-map { border-color: #10b981; }
        </style>
    </head>
    <body class="bg-gray-50">
        <div id="app">
            <header class="bg-white shadow-sm border-b">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between items-center h-16">
                        <div class="flex items-center">
                            <i class="fas fa-chart-network text-blue-600 text-2xl mr-3"></i>
                            <h1 class="text-xl font-bold text-gray-900">Business Model Canvas Generator</h1>
                        </div>
                        <nav class="flex space-x-4">
                            <button id="nav-dashboard" class="nav-btn px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors active">
                                <i class="fas fa-home mr-1"></i> Dashboard
                            </button>
                            <button id="nav-bmc" class="nav-btn px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                                <i class="fas fa-th-large mr-1"></i> Business Model Canvas
                            </button>
                            <button id="nav-vpc" class="nav-btn px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                                <i class="fas fa-bullseye mr-1"></i> Value Proposition Canvas
                            </button>
                        </nav>
                    </div>
                </div>
            </header>

            <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <!-- Dashboard View -->
                <div id="dashboard-view" class="view">
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-900 mb-2">Tus Proyectos</h2>
                        <p class="text-gray-600">Gestiona tus Business Model Canvas y Value Proposition Canvas</p>
                    </div>
                    
                    <div class="grid md:grid-cols-2 gap-6 mb-8">
                        <div class="bg-white p-6 rounded-lg shadow-sm border">
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="text-lg font-semibold text-gray-900">Business Models</h3>
                                <button id="create-bmc" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                    <i class="fas fa-plus mr-2"></i>Nuevo BMC
                                </button>
                            </div>
                            <div id="business-models-list" class="space-y-3">
                                <!-- Business models will be loaded here -->
                            </div>
                        </div>
                        
                        <div class="bg-white p-6 rounded-lg shadow-sm border">
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="text-lg font-semibold text-gray-900">Value Propositions</h3>
                                <button id="create-vpc" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                                    <i class="fas fa-plus mr-2"></i>Nueva VPC
                                </button>
                            </div>
                            <div id="value-propositions-list" class="space-y-3">
                                <!-- Value propositions will be loaded here -->
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Business Model Canvas View -->
                <div id="bmc-view" class="view hidden">
                    <div class="mb-6 flex justify-between items-center">
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900">Business Model Canvas</h2>
                            <p class="text-gray-600">Metodología de Osterwalder & Pigneur</p>
                        </div>
                        <div class="flex space-x-3">
                            <button id="save-bmc" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                <i class="fas fa-save mr-2"></i>Guardar
                            </button>
                            <button id="export-bmc-pdf" class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                                <i class="fas fa-file-pdf mr-2"></i>Exportar PDF
                            </button>
                        </div>
                    </div>

                    <div class="bg-white p-6 rounded-lg shadow-sm border mb-6">
                        <div class="grid grid-cols-2 gap-4">
                            <input 
                                type="text" 
                                id="bmc-name" 
                                placeholder="Nombre del Business Model" 
                                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                            <input 
                                type="text" 
                                id="bmc-description" 
                                placeholder="Descripción" 
                                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                        </div>
                    </div>
                    
                    <!-- Business Model Canvas Grid -->
                    <div id="bmc-canvas" class="bg-white p-6 rounded-lg shadow-lg border">
                        <!-- Canvas grid will be generated by JavaScript -->
                    </div>
                </div>

                <!-- Value Proposition Canvas View -->
                <div id="vpc-view" class="view hidden">
                    <div class="mb-6 flex justify-between items-center">
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900">Value Proposition Canvas</h2>
                            <p class="text-gray-600">Customer Profile + Value Map + Fit</p>
                        </div>
                        <div class="flex space-x-3">
                            <button id="save-vpc" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                <i class="fas fa-save mr-2"></i>Guardar
                            </button>
                            <button id="export-vpc-pdf" class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                                <i class="fas fa-file-pdf mr-2"></i>Exportar PDF
                            </button>
                        </div>
                    </div>

                    <div class="bg-white p-6 rounded-lg shadow-sm border mb-6">
                        <div class="grid grid-cols-3 gap-4">
                            <input 
                                type="text" 
                                id="vpc-name" 
                                placeholder="Nombre de la Value Proposition" 
                                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            >
                            <input 
                                type="text" 
                                id="vpc-description" 
                                placeholder="Descripción" 
                                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            >
                            <select 
                                id="vpc-business-model" 
                                class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            >
                                <option value="">Seleccionar Business Model</option>
                            </select>
                        </div>
                    </div>
                    
                    <!-- Value Proposition Canvas -->
                    <div id="vpc-canvas" class="bg-white p-6 rounded-lg shadow-lg border">
                        <div class="grid md:grid-cols-2 gap-8">
                            <!-- Customer Profile -->
                            <div class="customer-profile">
                                <h3 class="text-xl font-bold text-orange-600 mb-4 text-center">
                                    <i class="fas fa-user-circle mr-2"></i>Customer Profile
                                </h3>
                                
                                <!-- Customer Jobs -->
                                <div class="vp-section p-4 mb-4">
                                    <h4 class="font-semibold text-gray-700 mb-2">
                                        <i class="fas fa-briefcase mr-2"></i>Customer Jobs
                                    </h4>
                                    <p class="text-sm text-gray-500 mb-3">¿Qué trabajos están tratando de hacer tus clientes?</p>
                                    <div id="customer-jobs" class="min-h-20">
                                        <!-- Jobs will be added here -->
                                    </div>
                                    <button class="add-item-btn w-full mt-2 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded hover:border-orange-400 hover:text-orange-600" data-section="customer_jobs">
                                        <i class="fas fa-plus mr-2"></i>Agregar Job
                                    </button>
                                </div>
                                
                                <!-- Customer Pains -->
                                <div class="vp-section p-4 mb-4">
                                    <h4 class="font-semibold text-gray-700 mb-2">
                                        <i class="fas fa-exclamation-triangle mr-2"></i>Customer Pains
                                    </h4>
                                    <p class="text-sm text-gray-500 mb-3">¿Qué dolores experimentan tus clientes?</p>
                                    <div id="customer-pains" class="min-h-20">
                                        <!-- Pains will be added here -->
                                    </div>
                                    <button class="add-item-btn w-full mt-2 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded hover:border-orange-400 hover:text-orange-600" data-section="customer_pains">
                                        <i class="fas fa-plus mr-2"></i>Agregar Pain
                                    </button>
                                </div>
                                
                                <!-- Customer Gains -->
                                <div class="vp-section p-4">
                                    <h4 class="font-semibold text-gray-700 mb-2">
                                        <i class="fas fa-trophy mr-2"></i>Customer Gains
                                    </h4>
                                    <p class="text-sm text-gray-500 mb-3">¿Qué beneficios esperan tus clientes?</p>
                                    <div id="customer-gains" class="min-h-20">
                                        <!-- Gains will be added here -->
                                    </div>
                                    <button class="add-item-btn w-full mt-2 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded hover:border-orange-400 hover:text-orange-600" data-section="customer_gains">
                                        <i class="fas fa-plus mr-2"></i>Agregar Gain
                                    </button>
                                </div>
                            </div>
                            
                            <!-- Value Map -->
                            <div class="value-map">
                                <h3 class="text-xl font-bold text-green-600 mb-4 text-center">
                                    <i class="fas fa-gem mr-2"></i>Value Map
                                </h3>
                                
                                <!-- Products & Services -->
                                <div class="vp-section p-4 mb-4">
                                    <h4 class="font-semibold text-gray-700 mb-2">
                                        <i class="fas fa-box mr-2"></i>Products & Services
                                    </h4>
                                    <p class="text-sm text-gray-500 mb-3">¿Qué productos y servicios ofreces?</p>
                                    <div id="products-services" class="min-h-20">
                                        <!-- Products & Services will be added here -->
                                    </div>
                                    <button class="add-item-btn w-full mt-2 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded hover:border-green-400 hover:text-green-600" data-section="products_services">
                                        <i class="fas fa-plus mr-2"></i>Agregar Producto/Servicio
                                    </button>
                                </div>
                                
                                <!-- Pain Relievers -->
                                <div class="vp-section p-4 mb-4">
                                    <h4 class="font-semibold text-gray-700 mb-2">
                                        <i class="fas fa-medkit mr-2"></i>Pain Relievers
                                    </h4>
                                    <p class="text-sm text-gray-500 mb-3">¿Cómo alivias los dolores de tus clientes?</p>
                                    <div id="pain-relievers" class="min-h-20">
                                        <!-- Pain Relievers will be added here -->
                                    </div>
                                    <button class="add-item-btn w-full mt-2 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded hover:border-green-400 hover:text-green-600" data-section="pain_relievers">
                                        <i class="fas fa-plus mr-2"></i>Agregar Pain Reliever
                                    </button>
                                </div>
                                
                                <!-- Gain Creators -->
                                <div class="vp-section p-4">
                                    <h4 class="font-semibold text-gray-700 mb-2">
                                        <i class="fas fa-rocket mr-2"></i>Gain Creators
                                    </h4>
                                    <p class="text-sm text-gray-500 mb-3">¿Cómo creas beneficios para tus clientes?</p>
                                    <div id="gain-creators" class="min-h-20">
                                        <!-- Gain Creators will be added here -->
                                    </div>
                                    <button class="add-item-btn w-full mt-2 py-2 border-2 border-dashed border-gray-300 text-gray-500 rounded hover:border-green-400 hover:text-green-600" data-section="gain_creators">
                                        <i class="fas fa-plus mr-2"></i>Agregar Gain Creator
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Fit Analysis -->
                        <div class="mt-8 p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                            <h3 class="text-lg font-bold text-gray-800 mb-3 text-center">
                                <i class="fas fa-link mr-2"></i>Fit Analysis
                            </h3>
                            <p class="text-sm text-gray-600 text-center mb-4">
                                El Fit se logra cuando tus productos y servicios abordan trabajos importantes, 
                                alivian dolores extremos y crean beneficios esenciales que los clientes valoran.
                            </p>
                            <div class="grid md:grid-cols-3 gap-4 text-center">
                                <div class="p-3 bg-white rounded border">
                                    <i class="fas fa-check-circle text-green-500 text-xl mb-2"></i>
                                    <p class="text-sm font-medium">Jobs Addressed</p>
                                    <p class="text-2xl font-bold text-green-600" id="jobs-fit">0</p>
                                </div>
                                <div class="p-3 bg-white rounded border">
                                    <i class="fas fa-shield-alt text-blue-500 text-xl mb-2"></i>
                                    <p class="text-sm font-medium">Pains Relieved</p>
                                    <p class="text-2xl font-bold text-blue-600" id="pains-fit">0</p>
                                </div>
                                <div class="p-3 bg-white rounded border">
                                    <i class="fas fa-star text-yellow-500 text-xl mb-2"></i>
                                    <p class="text-sm font-medium">Gains Created</p>
                                    <p class="text-2xl font-bold text-yellow-600" id="gains-fit">0</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/storage.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app