# ANEXO AL ENCARGO: comprobaciones previas sobre Harvey (3 de noviembre de 2026)

Pega este anexo al final del encargo, antes de "Empieza por la FASE 1".

---

ANEXO. COMPROBACIONES YA REALIZADAS SOBRE EL REPOSITORIO OFICIAL

Las he hecho leyendo el repositorio https://github.com/ethanplusai/harvey. Verifícalas tú también antes de instalar, porque el proyecto se actualiza casi a diario.

1. Estado del proyecto
- Está activo: los últimos cambios son del 1 de noviembre de 2026. Licencia MIT, gratuito.
- Necesita Python 3.11 o superior y Claude Code con sesión iniciada (claude login) en un plan Pro o Max. No usa API de pago: funciona con mi suscripción de Claude.
- Windows es compatible usando Claude como proveedor; sus pruebas automáticas se ejecutan también en Windows. La alternativa Codex no funciona en Windows: no la configures.
- No hace falta WSL2 ni Docker. Usa la instalación con pip y entorno virtual que indica el README, adaptada a Windows (py -3.12 -m venv .venv y .venv\Scripts\activate).
- El repositorio incluye un CLAUDE.md que convierte a Claude Code en asistente de instalación. Puedes usarlo, pero estas instrucciones mandan sobre él cuando haya conflicto.
- El panel se abre en http://127.0.0.1:5555 y solo es accesible desde mi PC.
- La búsqueda gratuita de empresas usa OpenStreetMap. Las otras fuentes son de pago: no las actives sin mi aprobación y sin decirme antes su precio (harvey discover --providers).

2. Lo que NO se debe usar de Harvey en España
Harvey está pensado para enviar correo comercial en frío al estilo de EE. UU. (CAN-SPAM). En España, el artículo 21 de la LSSI-CE prohíbe enviar comunicaciones comerciales por correo electrónico o medios equivalentes sin consentimiento previo y expreso, también a direcciones de empresa. El "interés legítimo" del RGPD no cubre ese envío.
Por tanto:
- NO conectes ningún buzón de correo (Gmail, Microsoft 365, SMTP), ni Instantly, ni TrulyInbox, ni el envío automático por LinkedIn.
- NO compres un dominio secundario ni un servicio de calentamiento de correo, aunque el README los recomiende.
- Configura Harvey para que no envíe nada: sin buzón conectado y con la aprobación manual activada. Comprueba en la configuración que el modo piloto automático está desactivado.
- Usa Harvey solo para: descubrir empresas, leer sus webs públicas, clasificar oportunidades, preparar fichas, argumentarios telefónicos y borradores, y llevar el seguimiento en su panel.
- Los borradores de correo solo se usarán con contactos que hayan dado su consentimiento o con clientes actuales (excepción del art. 21.2 LSSI). Los enviaré yo a mano.
- Llamadas comerciales: antes de llamar, consulta la Lista Robinson y la lista de exclusión propia, y anota la base jurídica. Avísame de cualquier duda sobre la normativa de llamadas (art. 66 de la Ley General de Telecomunicaciones) para que la consulte con mi asesor.
- Desactiva o no utilices la búsqueda de correos personales de responsables (email_finder / enrich). Guarda solo los datos de contacto genéricos de la empresa publicados por ella misma.

3. Adaptaciones necesarias
- Harvey trabaja en inglés y para productos de software. Sus "signals", prompts y skills hay que adaptarlos a seguros y al español: flotas, naves, comunidades, RC, colectivos, renovaciones.
- Comprueba si Harvey guarda la procedencia de cada dato. Si no lo hace, añade al CRM los campos que pide el apartado 7: procedencia, base jurídica, exclusión, oposición, bajas y conservación.
- Antes de modificar el código de Harvey, crea una rama o copia propia para que las actualizaciones no borren mis cambios.

4. Mi condición de agente
Antes de escribir los argumentarios, pregúntame si soy agente exclusivo o agente vinculado, y con qué compañías trabajo. Un agente exclusivo no puede decir que "compara varias compañías". No uses ese argumento hasta que te lo confirme.

5. Material ya disponible
Si ya se ha podido subir, en el repositorio segurosjbrasal-tech/segurosjbrasal (rama claude/harvey-sales-agent-u9eeex) hay un widget de chat web llamado "Harvey" y un guion comercial (harvey/HARVEY.md). Es distinto del Harvey de ethanplusai: sirve para captar a los visitantes de la web y puede reutilizarse en los argumentarios.
