# 06 Railway Project Guide

Railway is a modern deployment platform that simplifies infrastructure provisioning, local development, and cloud deployment. It enables developers to focus on building applications while Railway handles the operational complexity.

## Why Railway for this project

This project uses Railway to deploy both backend and frontend services with minimal configuration. Railway provides:

- **Infrastructure as code** through service configuration
- **Local development support** with the same environment as production
- **Automatic GitHub deployment** on push
- **Built-in logs and metrics** for troubleshooting
- **Private networking** between services
- **Public domain/SSL support** for web access

## Project services

### CS-Finals-Project (Backend)

- **Type**: Primary backend service
- **Tech**: FastAPI, SQLAlchemy, PostgreSQL
- **Purpose**: Hosts the API, database integration, prediction endpoint, and business logic

### CS-Finals-Project-GUI (Frontend)

- **Type**: Frontend service
- **Tech**: React, Vite
- **Purpose**: Hosts the tagging interface, admin dashboard, and analytics UI

## Architecture

```
┌─────────────────────────────────────────┐
│     CS-Finals-Project-GUI (Frontend)    │
│              (Online)                   │
└──────────────────┬──────────────────────┘
                   │
                   │ (Private Network)
                   │
┌──────────────────▼──────────────────────┐
│      CS-Finals-Project (Backend)        │
│              (Online)                   │
└─────────────────────────────────────────┘
```

Both services run in Railway and communicate over the platform's private network.

## Deployment status

- **CS-Finals-Project**: Online, 1 replica, healthy
- **CS-Finals-Project-GUI**: Online, 1 replica, healthy

## Next steps for Railway deployment

1. Review the Railway dashboard for logs and deployment history
2. Configure environment variables for each service
3. Add public domains if the frontend/backed must be externally accessible
4. Scale replicas when needed for load or availability
5. Add volumes or buckets if persistent storage is required

## Useful resources

- [Railway Documentation](https://docs.railway.com)
- [Railway Dashboard](https://railway.com)
- [GitHub Integration Guide](https://docs.railway.com/guides/github)
- [Railway Environment Variables](https://docs.railway.com/guides/variables)

*Generated on 2026-06-08*
