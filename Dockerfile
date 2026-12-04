# [Temuan 6] Base image usang (EOL) + jalan sebagai root -> dideteksi Trivy
FROM node:14
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --production
COPY app.js .
EXPOSE 3000
CMD ["node", "app.js"]
