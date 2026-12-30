FROM nginx:alpine
COPY index.html estilo.css app.js logica.js questoes.js /usr/share/nginx/html/
COPY fontes /usr/share/nginx/html/fontes/
