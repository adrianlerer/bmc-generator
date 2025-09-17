// Business Model Canvas Generator - Frontend Application
class BMCGenerator {
    constructor() {
        this.currentView = 'dashboard';
        this.currentBMC = null;
        this.currentVPC = null;
        this.useLocalStorage = false; // Will be set after detecting API availability
        this.bmcBlocks = [
            { id: 'key_partnerships', title: 'Key Partnerships', description: '¿Quiénes son nuestros socios clave?' },
            { id: 'key_activities', title: 'Key Activities', description: '¿Cuáles son nuestras actividades clave?' },
            { id: 'key_resources', title: 'Key Resources', description: '¿Cuáles son nuestros recursos clave?' },
            { id: 'cost_structure', title: 'Cost Structure', description: '¿Cuál es nuestra estructura de costos?' },
            { id: 'value_propositions', title: 'Value Propositions', description: '¿Qué valor entregamos al cliente?' },
            { id: 'customer_relationships', title: 'Customer Relationships', description: '¿Qué tipo de relación establecemos?' },
            { id: 'channels', title: 'Channels', description: '¿Por qué canales llegamos a los clientes?' },
            { id: 'customer_segments', title: 'Customer Segments', description: '¿Para quién creamos valor?' },
            { id: 'revenue_streams', title: 'Revenue Streams', description: '¿Cuáles son nuestras fuentes de ingresos?' }
        ];
        
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupEventListeners();
        this.loadDashboard();
        this.generateBMCCanvas();
        this.generateVPCCanvas();
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const viewId = e.target.id.replace('nav-', '');
                this.showView(viewId);
            });
        });
    }

    showView(viewName) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.add('hidden');
        });
        
        // Show selected view
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.remove('hidden');
        }
        
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active', 'text-blue-600');
            btn.classList.add('text-gray-600');
        });
        
        const activeBtn = document.getElementById(`nav-${viewName}`);
        if (activeBtn) {
            activeBtn.classList.add('active', 'text-blue-600');
            activeBtn.classList.remove('text-gray-600');
        }
        
        this.currentView = viewName;
        
        // Load data for specific views
        if (viewName === 'dashboard') {
            this.loadDashboard();
        }
    }

    setupEventListeners() {
        // Dashboard events
        document.getElementById('create-bmc')?.addEventListener('click', () => this.createNewBMC());
        document.getElementById('create-vpc')?.addEventListener('click', () => this.createNewVPC());
        
        // BMC events
        document.getElementById('save-bmc')?.addEventListener('click', () => this.saveBMC());
        document.getElementById('export-bmc-pdf')?.addEventListener('click', () => this.exportBMCToPDF());
        
        // VPC events
        document.getElementById('save-vpc')?.addEventListener('click', () => this.saveVPC());
        document.getElementById('export-vpc-pdf')?.addEventListener('click', () => this.exportVPCToPDF());
        
        // VPC add item events
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-item-btn') || e.target.closest('.add-item-btn')) {
                const btn = e.target.classList.contains('add-item-btn') ? e.target : e.target.closest('.add-item-btn');
                const section = btn.dataset.section;
                this.addVPCItem(section);
            }
            
            if (e.target.classList.contains('remove-item')) {
                e.target.closest('.sticky-note').remove();
                this.updateFitAnalysis();
            }
        });
    }

    async loadDashboard() {
        try {
            let bmcData, vpcData;
            
            if (this.useLocalStorage) {
                // Use localStorage fallback
                bmcData = window.localDB.getBusinessModels();
                vpcData = window.localDB.getValuePropositions();
            } else {
                try {
                    // Try API first
                    const bmcResponse = await axios.get('/api/business-models');
                    const vpcResponse = await axios.get('/api/value-propositions');
                    bmcData = bmcResponse.data.data;
                    vpcData = vpcResponse.data.data;
                } catch (apiError) {
                    console.log('API not available, using localStorage');
                    this.useLocalStorage = true;
                    bmcData = window.localDB.getBusinessModels();
                    vpcData = window.localDB.getValuePropositions();
                }
            }
            
            this.displayBusinessModels(bmcData);
            this.displayValuePropositions(vpcData);
        } catch (error) {
            console.error('Error loading dashboard:', error);
            // Show user-friendly message
            this.showMessage('Bienvenido! Los datos se guardarán localmente en tu navegador.', 'info');
        }
    }

    displayBusinessModels(models) {
        const container = document.getElementById('business-models-list');
        if (!container) return;
        
        if (!models || models.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No hay business models creados</p>';
            return;
        }
        
        container.innerHTML = models.map(model => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div class="flex-1">
                    <h4 class="font-medium text-gray-900">${this.escapeHtml(model.name)}</h4>
                    <p class="text-sm text-gray-600">${this.escapeHtml(model.description || 'Sin descripción')}</p>
                    <p class="text-xs text-gray-400">Actualizado: ${new Date(model.updated_at).toLocaleDateString()}</p>
                </div>
                <div class="flex space-x-2">
                    <button onclick="bmcApp.editBMC(${model.id})" class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="bmcApp.deleteBMC(${model.id})" class="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    displayValuePropositions(vps) {
        const container = document.getElementById('value-propositions-list');
        if (!container) return;
        
        if (!vps || vps.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No hay value propositions creadas</p>';
            return;
        }
        
        container.innerHTML = vps.map(vp => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div class="flex-1">
                    <h4 class="font-medium text-gray-900">${this.escapeHtml(vp.name)}</h4>
                    <p class="text-sm text-gray-600">${this.escapeHtml(vp.description || 'Sin descripción')}</p>
                    <p class="text-xs text-gray-400">BMC: ${this.escapeHtml(vp.business_model_name || 'No asignado')}</p>
                    <p class="text-xs text-gray-400">Actualizado: ${new Date(vp.updated_at).toLocaleDateString()}</p>
                </div>
                <div class="flex space-x-2">
                    <button onclick="bmcApp.editVPC(${vp.id})" class="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="bmcApp.deleteVPC(${vp.id})" class="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    generateBMCCanvas() {
        const canvas = document.getElementById('bmc-canvas');
        if (!canvas) return;
        
        canvas.innerHTML = `
            <div class="grid grid-cols-5 gap-4 h-auto">
                <!-- Row 1 -->
                <div class="canvas-block p-4" data-block="key_partnerships">
                    <h3 class="font-bold text-sm text-blue-600 mb-2">Key Partnerships</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Quiénes son nuestros socios clave?</p>
                    <div class="content-area" id="key_partnerships_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Proveedores clave, socios estratégicos, joint ventures..."
                            data-block="key_partnerships"
                        ></textarea>
                    </div>
                </div>
                
                <div class="canvas-block p-4" data-block="key_activities">
                    <h3 class="font-bold text-sm text-blue-600 mb-2">Key Activities</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Cuáles son nuestras actividades clave?</p>
                    <div class="content-area" id="key_activities_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Producción, resolución de problemas, plataforma/red..."
                            data-block="key_activities"
                        ></textarea>
                    </div>
                </div>
                
                <div class="canvas-block p-4" data-block="value_propositions">
                    <h3 class="font-bold text-sm text-red-600 mb-2">Value Propositions</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Qué valor entregamos al cliente?</p>
                    <div class="content-area" id="value_propositions_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Novedad, rendimiento, personalización, diseño..."
                            data-block="value_propositions"
                        ></textarea>
                    </div>
                </div>
                
                <div class="canvas-block p-4" data-block="customer_relationships">
                    <h3 class="font-bold text-sm text-blue-600 mb-2">Customer Relationships</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Qué tipo de relación establecemos?</p>
                    <div class="content-area" id="customer_relationships_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Asistencia personal, autoservicio, comunidades..."
                            data-block="customer_relationships"
                        ></textarea>
                    </div>
                </div>
                
                <div class="canvas-block p-4" data-block="customer_segments">
                    <h3 class="font-bold text-sm text-blue-600 mb-2">Customer Segments</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Para quién creamos valor?</p>
                    <div class="content-area" id="customer_segments_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Mercado masivo, nicho, segmentado, diversificado..."
                            data-block="customer_segments"
                        ></textarea>
                    </div>
                </div>
                
                <!-- Row 2 -->
                <div class="canvas-block p-4" data-block="key_resources">
                    <h3 class="font-bold text-sm text-blue-600 mb-2">Key Resources</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Cuáles son nuestros recursos clave?</p>
                    <div class="content-area" id="key_resources_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Recursos físicos, intelectuales, humanos, financieros..."
                            data-block="key_resources"
                        ></textarea>
                    </div>
                </div>
                
                <div class="col-span-2 canvas-block p-4" data-block="channels">
                    <h3 class="font-bold text-sm text-blue-600 mb-2">Channels</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Por qué canales llegamos a los clientes?</p>
                    <div class="content-area" id="channels_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Equipos de venta, tienda web, tiendas propias, socios, mayoristas..."
                            data-block="channels"
                        ></textarea>
                    </div>
                </div>
                
                <div class="col-span-2 canvas-block p-4" data-block="cost_structure">
                    <h3 class="font-bold text-sm text-green-600 mb-2">Cost Structure</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Cuál es nuestra estructura de costos?</p>
                    <div class="content-area" id="cost_structure_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Costos fijos, variables, economías de escala, economías de alcance..."
                            data-block="cost_structure"
                        ></textarea>
                    </div>
                </div>
                
                <!-- Row 3 -->
                <div class="col-span-3"></div>
                
                <div class="col-span-2 canvas-block p-4" data-block="revenue_streams">
                    <h3 class="font-bold text-sm text-green-600 mb-2">Revenue Streams</h3>
                    <p class="text-xs text-gray-500 mb-3">¿Cuáles son nuestras fuentes de ingresos?</p>
                    <div class="content-area" id="revenue_streams_content">
                        <textarea 
                            class="w-full h-24 p-2 text-sm border-0 bg-transparent resize-none focus:outline-none" 
                            placeholder="Ej: Venta de activos, cuota de uso, suscripción, licencias..."
                            data-block="revenue_streams"
                        ></textarea>
                    </div>
                </div>
            </div>
        `;
        
        // Add event listeners to textareas
        canvas.querySelectorAll('textarea').forEach(textarea => {
            textarea.addEventListener('focus', () => {
                textarea.closest('.canvas-block').classList.add('active');
            });
            
            textarea.addEventListener('blur', () => {
                textarea.closest('.canvas-block').classList.remove('active');
            });
        });
    }

    async createNewBMC() {
        this.currentBMC = null;
        document.getElementById('bmc-name').value = '';
        document.getElementById('bmc-description').value = '';
        
        // Clear all textareas
        document.querySelectorAll('#bmc-canvas textarea').forEach(textarea => {
            textarea.value = '';
        });
        
        this.showView('bmc');
    }

    async editBMC(id) {
        try {
            let bmc;
            
            if (this.useLocalStorage) {
                bmc = window.localDB.getBusinessModel(id);
            } else {
                try {
                    const response = await axios.get(`/api/business-models/${id}`);
                    bmc = response.data.data;
                } catch (apiError) {
                    this.useLocalStorage = true;
                    bmc = window.localDB.getBusinessModel(id);
                }
            }
            
            if (!bmc) {
                alert('Business Model Canvas no encontrado');
                return;
            }
            
            this.currentBMC = bmc;
            document.getElementById('bmc-name').value = bmc.name || '';
            document.getElementById('bmc-description').value = bmc.description || '';
            
            // Load canvas data
            if (bmc.canvas) {
                Object.keys(bmc.canvas).forEach(blockType => {
                    const textarea = document.querySelector(`textarea[data-block="${blockType}"]`);
                    if (textarea && Array.isArray(bmc.canvas[blockType])) {
                        textarea.value = bmc.canvas[blockType].join('\\n');
                    }
                });
            }
            
            this.showView('bmc');
        } catch (error) {
            console.error('Error loading BMC:', error);
            alert('Error al cargar el Business Model Canvas');
        }
    }

    async saveBMC() {
        const name = document.getElementById('bmc-name').value.trim();
        const description = document.getElementById('bmc-description').value.trim();
        
        if (!name) {
            alert('Por favor ingresa un nombre para el Business Model Canvas');
            return;
        }
        
        // Collect canvas data
        const canvas = {};
        document.querySelectorAll('#bmc-canvas textarea').forEach(textarea => {
            const blockType = textarea.dataset.block;
            const value = textarea.value.trim();
            if (value) {
                canvas[blockType] = value.split('\\n').filter(line => line.trim());
            } else {
                canvas[blockType] = [];
            }
        });
        
        try {
            if (this.useLocalStorage) {
                // Use localStorage
                if (this.currentBMC?.id) {
                    // Update existing
                    window.localDB.updateBusinessModel(this.currentBMC.id, {
                        name, description, canvas
                    });
                } else {
                    // Create new
                    const newBMC = window.localDB.createBusinessModel({ name, description });
                    window.localDB.updateBusinessModel(newBMC.id, {
                        name, description, canvas
                    });
                    this.currentBMC = newBMC;
                }
                
                this.showMessage('Business Model Canvas guardado exitosamente', 'success');
                this.loadDashboard();
            } else {
                try {
                    let response;
                    if (this.currentBMC?.id) {
                        // Update existing
                        response = await axios.put(`/api/business-models/${this.currentBMC.id}`, {
                            name, description, canvas
                        });
                    } else {
                        // Create new
                        response = await axios.post('/api/business-models', {
                            name, description
                        });
                        
                        const newId = response.data.data.id;
                        // Save canvas data
                        await axios.put(`/api/business-models/${newId}`, {
                            name, description, canvas
                        });
                        
                        this.currentBMC = { id: newId, name, description };
                    }
                    
                    this.showMessage('Business Model Canvas guardado exitosamente', 'success');
                    this.loadDashboard();
                } catch (apiError) {
                    // Fallback to localStorage
                    this.useLocalStorage = true;
                    await this.saveBMC(); // Recursive call with localStorage
                }
            }
        } catch (error) {
            console.error('Error saving BMC:', error);
            this.showMessage('Error al guardar el Business Model Canvas', 'error');
        }
    }

    async deleteBMC(id) {
        if (confirm('¿Estás seguro de que quieres eliminar este Business Model Canvas?')) {
            try {
                await axios.delete(`/api/business-models/${id}`);
                alert('Business Model Canvas eliminado exitosamente');
                this.loadDashboard();
            } catch (error) {
                console.error('Error deleting BMC:', error);
                alert('Error al eliminar el Business Model Canvas');
            }
        }
    }

    async exportBMCToPDF() {
        const name = document.getElementById('bmc-name').value.trim() || 'Business Model Canvas';
        
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
            
            // Title
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text(name, 148, 20, { align: 'center' });
            
            // Subtitle
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text('Business Model Canvas', 148, 28, { align: 'center' });
            
            // Get canvas data
            const canvas = {};
            document.querySelectorAll('#bmc-canvas textarea').forEach(textarea => {
                const blockType = textarea.dataset.block;
                canvas[blockType] = textarea.value.trim();
            });
            
            // Define block positions and sizes
            const blocks = [
                { id: 'key_partnerships', x: 10, y: 40, w: 55, h: 45, title: 'Key Partnerships' },
                { id: 'key_activities', x: 70, y: 40, w: 55, h: 45, title: 'Key Activities' },
                { id: 'value_propositions', x: 130, y: 40, w: 55, h: 90, title: 'Value Propositions' },
                { id: 'customer_relationships', x: 190, y: 40, w: 45, h: 45, title: 'Customer Relationships' },
                { id: 'customer_segments', x: 240, y: 40, w: 45, h: 90, title: 'Customer Segments' },
                { id: 'key_resources', x: 70, y: 90, w: 55, h: 40, title: 'Key Resources' },
                { id: 'channels', x: 190, y: 90, w: 45, h: 40, title: 'Channels' },
                { id: 'cost_structure', x: 10, y: 135, w: 115, h: 35, title: 'Cost Structure' },
                { id: 'revenue_streams', x: 130, y: 135, w: 155, h: 35, title: 'Revenue Streams' }
            ];
            
            // Draw blocks
            blocks.forEach(block => {
                // Block border
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.5);
                doc.rect(block.x, block.y, block.w, block.h);
                
                // Block title
                doc.setFontSize(8);
                doc.setFont(undefined, 'bold');
                doc.text(block.title, block.x + 2, block.y + 6);
                
                // Block content
                doc.setFontSize(7);
                doc.setFont(undefined, 'normal');
                const content = canvas[block.id] || '';
                if (content) {
                    const lines = doc.splitTextToSize(content, block.w - 4);
                    doc.text(lines, block.x + 2, block.y + 12);
                }
            });
            
            // Footer
            doc.setFontSize(8);
            doc.text('Generado con Business Model Canvas Generator', 148, 185, { align: 'center' });
            doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 148, 190, { align: 'center' });
            
            // Save PDF
            doc.save(`${name}.pdf`);
        } catch (error) {
            console.error('Error exporting PDF:', error);
            alert('Error al exportar el PDF');
        }
    }

    async createNewVPC() {
        // Load business models for selection
        try {
            const response = await axios.get('/api/business-models');
            const select = document.getElementById('vpc-business-model');
            select.innerHTML = '<option value="">Seleccionar Business Model</option>';
            
            if (response.data.data) {
                response.data.data.forEach(bm => {
                    select.innerHTML += `<option value="${bm.id}">${this.escapeHtml(bm.name)}</option>`;
                });
            }
        } catch (error) {
            console.error('Error loading business models:', error);
        }
        
        this.currentVPC = null;
        document.getElementById('vpc-name').value = '';
        document.getElementById('vpc-description').value = '';
        
        // Clear VPC sections
        ['customer-jobs', 'customer-pains', 'customer-gains', 
         'products-services', 'pain-relievers', 'gain-creators'].forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) section.innerHTML = '';
        });
        
        this.updateFitAnalysis();
        this.showView('vpc');
    }

    async editVPC(id) {
        try {
            // Load business models for selection
            const bmResponse = await axios.get('/api/business-models');
            const select = document.getElementById('vpc-business-model');
            select.innerHTML = '<option value="">Seleccionar Business Model</option>';
            
            if (bmResponse.data.data) {
                bmResponse.data.data.forEach(bm => {
                    select.innerHTML += `<option value="${bm.id}">${this.escapeHtml(bm.name)}</option>`;
                });
            }
            
            // Load VPC data
            const response = await axios.get(`/api/value-propositions/${id}`);
            const vpc = response.data.data;
            
            this.currentVPC = vpc;
            document.getElementById('vpc-name').value = vpc.name || '';
            document.getElementById('vpc-description').value = vpc.description || '';
            document.getElementById('vpc-business-model').value = vpc.business_model_id || '';
            
            // Load canvas data
            if (vpc.canvas) {
                this.loadVPCData(vpc.canvas);
            }
            
            this.updateFitAnalysis();
            this.showView('vpc');
        } catch (error) {
            console.error('Error loading VPC:', error);
            alert('Error al cargar el Value Proposition Canvas');
        }
    }

    loadVPCData(canvas) {
        const sectionMapping = {
            'customer_jobs': 'customer-jobs',
            'customer_pains': 'customer-pains', 
            'customer_gains': 'customer-gains',
            'products_services': 'products-services',
            'pain_relievers': 'pain-relievers',
            'gain_creators': 'gain-creators'
        };
        
        Object.keys(sectionMapping).forEach(key => {
            const sectionId = sectionMapping[key];
            const section = document.getElementById(sectionId);
            if (section && canvas.customer_profile?.[key]) {
                section.innerHTML = canvas.customer_profile[key].map(item => 
                    this.createStickyNote(item)
                ).join('');
            } else if (section && canvas.value_map?.[key]) {
                section.innerHTML = canvas.value_map[key].map(item => 
                    this.createStickyNote(item)
                ).join('');
            }
        });
    }

    createStickyNote(text) {
        return `
            <div class="sticky-note">
                <span class="editable-text" contenteditable="true">${this.escapeHtml(text)}</span>
                <button class="remove-item float-right ml-2 text-red-500 hover:text-red-700">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
    }

    addVPCItem(section) {
        const text = prompt('Ingresa el texto:');
        if (text && text.trim()) {
            const sectionMapping = {
                'customer_jobs': 'customer-jobs',
                'customer_pains': 'customer-pains', 
                'customer_gains': 'customer-gains',
                'products_services': 'products-services',
                'pain_relievers': 'pain-relievers',
                'gain_creators': 'gain-creators'
            };
            
            const containerId = sectionMapping[section];
            const container = document.getElementById(containerId);
            if (container) {
                container.innerHTML += this.createStickyNote(text.trim());
                this.updateFitAnalysis();
            }
        }
    }

    updateFitAnalysis() {
        // Count items in each section
        const jobsCount = document.querySelectorAll('#customer-jobs .sticky-note').length;
        const painsCount = document.querySelectorAll('#customer-pains .sticky-note').length;
        const gainsCount = document.querySelectorAll('#customer-gains .sticky-note').length;
        
        const productsCount = document.querySelectorAll('#products-services .sticky-note').length;
        const painRelieversCount = document.querySelectorAll('#pain-relievers .sticky-note').length;
        const gainCreatorsCount = document.querySelectorAll('#gain-creators .sticky-note').length;
        
        // Calculate fit scores (simplified)
        const jobsFit = Math.min(jobsCount, productsCount);
        const painsFit = Math.min(painsCount, painRelieversCount);
        const gainsFit = Math.min(gainsCount, gainCreatorsCount);
        
        // Update UI
        document.getElementById('jobs-fit').textContent = jobsFit;
        document.getElementById('pains-fit').textContent = painsFit;
        document.getElementById('gains-fit').textContent = gainsFit;
    }

    async saveVPC() {
        const name = document.getElementById('vpc-name').value.trim();
        const description = document.getElementById('vpc-description').value.trim();
        const businessModelId = document.getElementById('vpc-business-model').value;
        
        if (!name) {
            alert('Por favor ingresa un nombre para el Value Proposition Canvas');
            return;
        }
        
        // Collect canvas data
        const canvas = {
            customer_profile: {
                jobs: this.extractSectionData('customer-jobs'),
                pains: this.extractSectionData('customer-pains'),
                gains: this.extractSectionData('customer-gains')
            },
            value_map: {
                products_services: this.extractSectionData('products-services'),
                pain_relievers: this.extractSectionData('pain-relievers'),
                gain_creators: this.extractSectionData('gain-creators')
            }
        };
        
        try {
            let response;
            if (this.currentVPC?.id) {
                // Update existing
                response = await axios.put(`/api/value-propositions/${this.currentVPC.id}`, {
                    name, description, canvas
                });
            } else {
                // Create new
                response = await axios.post('/api/value-propositions', {
                    business_model_id: businessModelId || null,
                    name, description
                });
                
                const newId = response.data.data.id;
                // Save canvas data
                await axios.put(`/api/value-propositions/${newId}`, {
                    name, description, canvas
                });
                
                this.currentVPC = { id: newId, name, description };
            }
            
            alert('Value Proposition Canvas guardado exitosamente');
            this.loadDashboard();
        } catch (error) {
            console.error('Error saving VPC:', error);
            alert('Error al guardar el Value Proposition Canvas');
        }
    }

    extractSectionData(sectionId) {
        const section = document.getElementById(sectionId);
        if (!section) return [];
        
        const items = [];
        section.querySelectorAll('.sticky-note .editable-text').forEach(element => {
            const text = element.textContent.trim();
            if (text) items.push(text);
        });
        
        return items;
    }

    async deleteVPC(id) {
        if (confirm('¿Estás seguro de que quieres eliminar este Value Proposition Canvas?')) {
            try {
                await axios.delete(`/api/value-propositions/${id}`);
                alert('Value Proposition Canvas eliminado exitosamente');
                this.loadDashboard();
            } catch (error) {
                console.error('Error deleting VPC:', error);
                alert('Error al eliminar el Value Proposition Canvas');
            }
        }
    }

    async exportVPCToPDF() {
        const name = document.getElementById('vpc-name').value.trim() || 'Value Proposition Canvas';
        
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('l', 'mm', 'a4');
            
            // Title
            doc.setFontSize(16);
            doc.setFont(undefined, 'bold');
            doc.text(name, 148, 20, { align: 'center' });
            
            // Subtitle
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text('Value Proposition Canvas', 148, 28, { align: 'center' });
            
            // Customer Profile (Left side)
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('Customer Profile', 75, 45, { align: 'center' });
            
            // Customer Jobs
            doc.setFontSize(10);
            doc.text('Customer Jobs', 15, 60);
            const jobs = this.extractSectionData('customer-jobs');
            doc.setFontSize(8);
            doc.setFont(undefined, 'normal');
            let y = 65;
            jobs.forEach(job => {
                doc.text(`• ${job}`, 15, y);
                y += 5;
            });
            
            // Customer Pains
            y = Math.max(y + 10, 100);
            doc.setFontSize(10);
            doc.setFont(undefined, 'bold');
            doc.text('Customer Pains', 15, y);
            const pains = this.extractSectionData('customer-pains');
            doc.setFontSize(8);
            doc.setFont(undefined, 'normal');
            y += 5;
            pains.forEach(pain => {
                doc.text(`• ${pain}`, 15, y);
                y += 5;
            });
            
            // Customer Gains
            y = Math.max(y + 10, 140);
            doc.setFontSize(10);
            doc.setFont(undefined, 'bold');
            doc.text('Customer Gains', 15, y);
            const gains = this.extractSectionData('customer-gains');
            doc.setFontSize(8);
            doc.setFont(undefined, 'normal');
            y += 5;
            gains.forEach(gain => {
                doc.text(`• ${gain}`, 15, y);
                y += 5;
            });
            
            // Value Map (Right side)
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('Value Map', 220, 45, { align: 'center' });
            
            // Products & Services
            doc.setFontSize(10);
            doc.text('Products & Services', 160, 60);
            const products = this.extractSectionData('products-services');
            doc.setFontSize(8);
            doc.setFont(undefined, 'normal');
            y = 65;
            products.forEach(product => {
                doc.text(`• ${product}`, 160, y);
                y += 5;
            });
            
            // Pain Relievers
            y = Math.max(y + 10, 100);
            doc.setFontSize(10);
            doc.setFont(undefined, 'bold');
            doc.text('Pain Relievers', 160, y);
            const painRelievers = this.extractSectionData('pain-relievers');
            doc.setFontSize(8);
            doc.setFont(undefined, 'normal');
            y += 5;
            painRelievers.forEach(reliever => {
                doc.text(`• ${reliever}`, 160, y);
                y += 5;
            });
            
            // Gain Creators
            y = Math.max(y + 10, 140);
            doc.setFontSize(10);
            doc.setFont(undefined, 'bold');
            doc.text('Gain Creators', 160, y);
            const gainCreators = this.extractSectionData('gain-creators');
            doc.setFontSize(8);
            doc.setFont(undefined, 'normal');
            y += 5;
            gainCreators.forEach(creator => {
                doc.text(`• ${creator}`, 160, y);
                y += 5;
            });
            
            // Divider line
            doc.setLineWidth(0.5);
            doc.line(148, 40, 148, 180);
            
            // Footer
            doc.setFontSize(8);
            doc.text('Generado con Business Model Canvas Generator', 148, 185, { align: 'center' });
            doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 148, 190, { align: 'center' });
            
            // Save PDF
            doc.save(`${name}.pdf`);
        } catch (error) {
            console.error('Error exporting VPC PDF:', error);
            alert('Error al exportar el PDF');
        }
    }

    showMessage(text, type = 'info') {
        // Remove any existing messages
        const existingMessage = document.querySelector('.toast-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Create new message
        const message = document.createElement('div');
        message.className = `toast-message fixed top-4 right-4 px-4 py-2 rounded-lg text-white font-medium z-50 transform translate-x-full transition-transform duration-300`;
        
        switch(type) {
            case 'success':
                message.classList.add('bg-green-600');
                message.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${text}`;
                break;
            case 'error':
                message.classList.add('bg-red-600');
                message.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${text}`;
                break;
            default:
                message.classList.add('bg-blue-600');
                message.innerHTML = `<i class="fas fa-info-circle mr-2"></i>${text}`;
        }
        
        document.body.appendChild(message);
        
        // Show message
        setTimeout(() => {
            message.classList.remove('translate-x-full');
        }, 100);
        
        // Hide message
        setTimeout(() => {
            message.classList.add('translate-x-full');
            setTimeout(() => {
                if (message.parentNode) {
                    message.parentNode.removeChild(message);
                }
            }, 300);
        }, 3000);
    }

    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize the application
const bmcApp = new BMCGenerator();

// Make it globally available for onclick handlers
window.bmcApp = bmcApp;