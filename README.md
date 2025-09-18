# RSV-AT

This directory contains automated UI/API tests for the RSV Competition System, focusing on Project-related endpoints.

## Project Structure

```
api-tests/
├── models/             # TypeScript interfaces for API request/response models
│   └── project.ts      # Project-related models
├── project/            # Project-related API tests
│   ├── project.spec.ts           # Core Project API tests
│   ├── project-group.spec.ts     # Project Group API tests
│   └── project-character.spec.ts # Character Project API tests
├── utils/              # Helper utilities
│   └── apiHelper.ts    # API request helper class
├── .env.example        # Example environment variables
├── package.json        # Project dependencies
├── playwright.config.ts # Playwright configuration
└── README.md           # This file
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file based on `.env.example` and configure your environment:
   ```
   API_BASE_URL=https://your-api-url.com
   API_TOKEN=your_api_token_here
   ```

## Running Tests

Run all API tests:
```bash
npm test
```

Run only Project tests:
```bash
npm run test:project
```

Run a specific test file:
```bash
npx playwright test project/project-character.spec.ts
```

## Test Features

These API tests include:

- **Type Safety**: All requests and responses use TypeScript interfaces
- **Comprehensive Coverage**: Tests for all CRUD operations on Project endpoints
- **Data Validation**: Validates response structures and field requirements
- **Error Handling**: Tests for error cases and edge conditions
- **Authentication Awareness**: Tests gracefully handle authentication requirements
- **Test Steps**: Uses `test.step()` for granular test actions and reporting
- **Parameterized Tests**: Demonstrates data-driven testing approaches
- **Conditional Test Execution**: Uses `test.skip()` for dependencies between tests
- **Clean Test Data**: Creates and cleans up test data appropriately

## Reporting

Test results are available in multiple formats:
- Console output
- HTML report (`playwright-report/index.html`)
- Allure report (requires allure command-line tool)

To generate and view the HTML report after running tests:
```bash
npx playwright show-report
```

To generate and view the Allure report:
```bash
npx allure generate ./allure-results --clean
npx allure open ./allure-report
```

## Adding New Tests

When adding new tests:
1. Create appropriate models in the `models/` directory
2. Create test files in the relevant subdirectory
3. Follow the existing patterns for test organization and structure
4. Use `test.describe()` and `test.step()` for clear test organization
5. Handle authentication gracefully with conditional logic
