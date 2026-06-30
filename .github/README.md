# `.github`

GitHub configuration for BakeryOS.

## Contents

```
.github/
├── workflows/           # GitHub Actions CI/CD pipelines
│   ├── ci.yml           # Continuous integration (lint, typecheck, test, build)
│   ├── cd.yml           # Continuous deployment
│   └── release.yml      # Release automation
├── ISSUE_TEMPLATE/      # Issue templates
│   ├── bug-report.yml
│   ├── feature-request.yml
│   └── config.yml
├── PULL_REQUEST_TEMPLATE.md
└── CODEOWNERS           # Automatic code review assignments
```

## Workflows

| Workflow    | Trigger              | Description                          |
| ----------- | -------------------- | ------------------------------------ |
| CI          | PRs to `main`        | Lint, typecheck, test, build all packages |
| CD          | Push to `main`       | Build and deploy to staging/production |
| Release     | Tag push `v*`        | Create GitHub release, publish packages |
