FROM node:22-bookworm-slim AS frontend-build
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-build
WORKDIR /src
COPY backend/LibraryApi.csproj backend/
RUN dotnet restore backend/LibraryApi.csproj
COPY backend/ backend/
COPY --from=frontend-build /src/frontend/dist/ backend/wwwroot/
RUN dotnet publish backend/LibraryApi.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=backend-build /app/publish/ ./
USER $APP_UID
EXPOSE 8080
CMD ["sh", "-c", "exec dotnet LibraryApi.dll --urls http://0.0.0.0:${PORT:-8080}"]
