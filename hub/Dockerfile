FROM nginx:alpine
COPY index.html plus.js sw.js offline.json manifest.webmanifest icon-192.png icon-512.png /usr/share/nginx/html/
COPY floodcity/ /usr/share/nginx/html/floodcity/
COPY catadventure/ /usr/share/nginx/html/catadventure/
COPY frogger/ /usr/share/nginx/html/frogger/
COPY firefighter/ /usr/share/nginx/html/firefighter/
COPY tour/ /usr/share/nginx/html/tour/
COPY panne/ /usr/share/nginx/html/panne/
COPY neige/ /usr/share/nginx/html/neige/
COPY drones/ /usr/share/nginx/html/drones/
COPY serveurs/ /usr/share/nginx/html/serveurs/
COPY potager/ /usr/share/nginx/html/potager/
COPY aiguilleur/ /usr/share/nginx/html/aiguilleur/
COPY illuminations/ /usr/share/nginx/html/illuminations/
COPY soiree/ /usr/share/nginx/html/soiree/
COPY arkanoid/ /usr/share/nginx/html/arkanoid/
COPY nginx.conf /etc/nginx/conf.d/default.conf
RUN find /usr/share/nginx/html -type f -exec chmod 644 {} \; && find /usr/share/nginx/html -type d -exec chmod 755 {} \;
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
