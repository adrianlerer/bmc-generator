-- Sample Business Model Canvas
INSERT OR IGNORE INTO business_models (id, name, description) VALUES 
  (1, 'Business Model Canvas Generator', 'Una aplicación web para crear y gestionar Business Model Canvas y Value Proposition Canvas de forma profesional');

-- Sample Canvas Data - Business Model Canvas de ejemplo
INSERT OR IGNORE INTO canvas_data (business_model_id, block_type, content) VALUES 
  (1, 'customer_segments', '["Emprendedores", "Consultores estratégicos", "Directores de empresas", "Estudiantes de MBA"]'),
  (1, 'value_propositions', '["Herramientas digitales intuitivas", "Metodología probada de Osterwalder", "Exportación profesional a PDF", "Colaboración en tiempo real"]'),
  (1, 'channels', '["Aplicación web", "Marketing digital", "Referencias profesionales", "Partnerships con consultoras"]'),
  (1, 'customer_relationships', '["Autoservicio guiado", "Soporte técnico", "Comunidad de usuarios", "Tutoriales y recursos"]'),
  (1, 'revenue_streams', '["Suscripción mensual", "Plan empresarial", "Consultoría personalizada", "Licencias corporativas"]'),
  (1, 'key_resources', '["Plataforma tecnológica", "Metodología BMC/VPC", "Equipo de desarrollo", "Base de conocimiento"]'),
  (1, 'key_activities', '["Desarrollo de software", "Actualización de metodologías", "Soporte al cliente", "Marketing y ventas"]'),
  (1, 'key_partnerships', '["Cloudflare (infraestructura)", "Consultoras estratégicas", "Instituciones educativas", "Expertos en business model"]'),
  (1, 'cost_structure', '["Desarrollo y mantenimiento", "Infraestructura cloud", "Marketing digital", "Soporte y operaciones"]');

-- Sample Value Proposition
INSERT OR IGNORE INTO value_propositions (id, business_model_id, name, description) VALUES 
  (1, 1, 'Para Consultores Estratégicos', 'Herramientas profesionales para diseñar modelos de negocio con clientes corporativos');

-- Sample Value Proposition Data - Customer Profile
INSERT OR IGNORE INTO value_proposition_data (value_proposition_id, section_type, subsection, content) VALUES 
  (1, 'customer_profile', 'jobs', '["Crear modelos de negocio para clientes", "Facilitar workshops estratégicos", "Documentar propuestas de valor", "Presentar resultados de forma profesional"]'),
  (1, 'customer_profile', 'pains', '["Falta de herramientas digitales profesionales", "Tiempo excesivo en documentación", "Dificultad para colaborar con equipos remotos", "Presentaciones poco visuales"]'),
  (1, 'customer_profile', 'gains', '["Acelerar el proceso de consultoría", "Mejorar la calidad de las presentaciones", "Facilitar la colaboración", "Aumentar la satisfacción del cliente"]');

-- Sample Value Proposition Data - Value Map
INSERT OR IGNORE INTO value_proposition_data (value_proposition_id, section_type, subsection, content) VALUES 
  (1, 'value_map', 'products_services', '["Editor de Business Model Canvas", "Editor de Value Proposition Canvas", "Exportación a PDF", "Plantillas predefinidas", "Gestión de proyectos"]'),
  (1, 'value_map', 'pain_relievers', '["Interfaz intuitiva y profesional", "Generación automática de documentos", "Colaboración en tiempo real", "Presentaciones listas para cliente"]'),
  (1, 'value_map', 'gain_creators', '["Reduce tiempo de documentación en 70%", "Mejora calidad visual de presentaciones", "Permite colaboración remota efectiva", "Aumenta percepción de profesionalismo"]');