// Local Storage fallback for when D1 is not available
class LocalStorageDB {
    constructor() {
        this.initData();
    }

    initData() {
        if (!localStorage.getItem('bmc_business_models')) {
            const sampleData = {
                business_models: [
                    {
                        id: 1,
                        name: 'Business Model Canvas Generator',
                        description: 'Una aplicación web para crear y gestionar Business Model Canvas y Value Proposition Canvas de forma profesional',
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                ],
                canvas_data: [
                    {
                        business_model_id: 1,
                        block_type: 'customer_segments',
                        content: ["Emprendedores", "Consultores estratégicos", "Directores de empresas", "Estudiantes de MBA"]
                    },
                    {
                        business_model_id: 1,
                        block_type: 'value_propositions',
                        content: ["Herramientas digitales intuitivas", "Metodología probada de Osterwalder", "Exportación profesional a PDF", "Colaboración en tiempo real"]
                    }
                ],
                value_propositions: [
                    {
                        id: 1,
                        business_model_id: 1,
                        name: 'Para Consultores Estratégicos',
                        description: 'Herramientas profesionales para diseñar modelos de negocio con clientes corporativos',
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                ],
                value_proposition_data: []
            };

            localStorage.setItem('bmc_business_models', JSON.stringify(sampleData.business_models));
            localStorage.setItem('bmc_canvas_data', JSON.stringify(sampleData.canvas_data));
            localStorage.setItem('bmc_value_propositions', JSON.stringify(sampleData.value_propositions));
            localStorage.setItem('bmc_value_proposition_data', JSON.stringify(sampleData.value_proposition_data));
        }
    }

    // Business Models
    getBusinessModels() {
        return JSON.parse(localStorage.getItem('bmc_business_models') || '[]');
    }

    getBusinessModel(id) {
        const models = this.getBusinessModels();
        const model = models.find(m => m.id == id);
        if (!model) return null;

        const canvasData = this.getCanvasData(id);
        const canvas = {};
        canvasData.forEach(row => {
            canvas[row.block_type] = row.content;
        });

        return { ...model, canvas };
    }

    createBusinessModel(data) {
        const models = this.getBusinessModels();
        const newId = Math.max(...models.map(m => m.id), 0) + 1;
        const newModel = {
            id: newId,
            name: data.name,
            description: data.description,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        
        models.push(newModel);
        localStorage.setItem('bmc_business_models', JSON.stringify(models));
        return newModel;
    }

    updateBusinessModel(id, data) {
        const models = this.getBusinessModels();
        const index = models.findIndex(m => m.id == id);
        if (index === -1) return false;

        models[index] = {
            ...models[index],
            name: data.name,
            description: data.description,
            updated_at: new Date().toISOString()
        };

        localStorage.setItem('bmc_business_models', JSON.stringify(models));

        // Update canvas data
        if (data.canvas) {
            this.updateCanvasData(id, data.canvas);
        }

        return true;
    }

    deleteBusinessModel(id) {
        const models = this.getBusinessModels();
        const filtered = models.filter(m => m.id != id);
        localStorage.setItem('bmc_business_models', JSON.stringify(filtered));

        // Delete canvas data
        const canvasData = this.getCanvasData();
        const filteredCanvas = canvasData.filter(c => c.business_model_id != id);
        localStorage.setItem('bmc_canvas_data', JSON.stringify(filteredCanvas));

        return true;
    }

    // Canvas Data
    getCanvasData(businessModelId = null) {
        const allData = JSON.parse(localStorage.getItem('bmc_canvas_data') || '[]');
        return businessModelId ? allData.filter(d => d.business_model_id == businessModelId) : allData;
    }

    updateCanvasData(businessModelId, canvas) {
        const allData = this.getCanvasData();
        
        Object.keys(canvas).forEach(blockType => {
            const existingIndex = allData.findIndex(d => 
                d.business_model_id == businessModelId && d.block_type === blockType
            );

            const dataItem = {
                business_model_id: parseInt(businessModelId),
                block_type: blockType,
                content: canvas[blockType],
                updated_at: new Date().toISOString()
            };

            if (existingIndex >= 0) {
                allData[existingIndex] = dataItem;
            } else {
                allData.push(dataItem);
            }
        });

        localStorage.setItem('bmc_canvas_data', JSON.stringify(allData));
    }

    // Value Propositions
    getValuePropositions() {
        const vps = JSON.parse(localStorage.getItem('bmc_value_propositions') || '[]');
        const models = this.getBusinessModels();
        
        return vps.map(vp => {
            const model = models.find(m => m.id == vp.business_model_id);
            return {
                ...vp,
                business_model_name: model ? model.name : null
            };
        });
    }

    getValueProposition(id) {
        const vps = JSON.parse(localStorage.getItem('bmc_value_propositions') || '[]');
        const vp = vps.find(v => v.id == id);
        if (!vp) return null;

        const vpData = this.getValuePropositionData(id);
        const canvas = { customer_profile: {}, value_map: {} };
        
        vpData.forEach(row => {
            if (!canvas[row.section_type]) {
                canvas[row.section_type] = {};
            }
            canvas[row.section_type][row.subsection] = row.content;
        });

        return { ...vp, canvas };
    }

    createValueProposition(data) {
        const vps = this.getValuePropositions();
        const newId = Math.max(...vps.map(v => v.id), 0) + 1;
        const newVP = {
            id: newId,
            business_model_id: data.business_model_id,
            name: data.name,
            description: data.description,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        
        vps.push(newVP);
        localStorage.setItem('bmc_value_propositions', JSON.stringify(vps));
        return newVP;
    }

    updateValueProposition(id, data) {
        const vps = JSON.parse(localStorage.getItem('bmc_value_propositions') || '[]');
        const index = vps.findIndex(v => v.id == id);
        if (index === -1) return false;

        vps[index] = {
            ...vps[index],
            name: data.name,
            description: data.description,
            updated_at: new Date().toISOString()
        };

        localStorage.setItem('bmc_value_propositions', JSON.stringify(vps));

        // Update canvas data
        if (data.canvas) {
            this.updateValuePropositionData(id, data.canvas);
        }

        return true;
    }

    deleteValueProposition(id) {
        const vps = JSON.parse(localStorage.getItem('bmc_value_propositions') || '[]');
        const filtered = vps.filter(v => v.id != id);
        localStorage.setItem('bmc_value_propositions', JSON.stringify(filtered));

        // Delete canvas data
        const vpData = this.getValuePropositionData();
        const filteredData = vpData.filter(d => d.value_proposition_id != id);
        localStorage.setItem('bmc_value_proposition_data', JSON.stringify(filteredData));

        return true;
    }

    // Value Proposition Data
    getValuePropositionData(valuePropositionId = null) {
        const allData = JSON.parse(localStorage.getItem('bmc_value_proposition_data') || '[]');
        return valuePropositionId ? allData.filter(d => d.value_proposition_id == valuePropositionId) : allData;
    }

    updateValuePropositionData(valuePropositionId, canvas) {
        const allData = this.getValuePropositionData();
        
        Object.keys(canvas).forEach(sectionType => {
            Object.keys(canvas[sectionType]).forEach(subsection => {
                const existingIndex = allData.findIndex(d => 
                    d.value_proposition_id == valuePropositionId && 
                    d.section_type === sectionType && 
                    d.subsection === subsection
                );

                const dataItem = {
                    value_proposition_id: parseInt(valuePropositionId),
                    section_type: sectionType,
                    subsection: subsection,
                    content: canvas[sectionType][subsection],
                    updated_at: new Date().toISOString()
                };

                if (existingIndex >= 0) {
                    allData[existingIndex] = dataItem;
                } else {
                    allData.push(dataItem);
                }
            });
        });

        localStorage.setItem('bmc_value_proposition_data', JSON.stringify(allData));
    }
}

// Initialize global storage
window.localDB = new LocalStorageDB();