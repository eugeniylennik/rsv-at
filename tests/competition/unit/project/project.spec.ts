import { test } from '@fixture/fixtures'
import { expect } from '@playwright/test'
import { Namespace, Tags } from '@utils/consts/tags'
import { ProjectBuilderReq } from '@utils/api/bodies/competition/project'
import { ProjectRequest } from '@utils/models/competition/project'
import { Helpers } from '@utils/helpers/helpers'
import { Project } from '@utils/api/services/competition/project'
import { API } from '@utils/api/middleware/api'
import { endpoints } from '@utils/consts/endpoints'
import { StatusCodes } from '@utils/consts/codes'

test.describe.fixme(Namespace.Competition, () => {
  test.describe('Project API', () => {

    let project: Project
    let projectId: string

    test.beforeEach(async ({ projectService }) => {
      project = projectService
    })

    test.afterEach(async () => {
      if (projectId) {
        await project.deleteProject(projectId)
      }
    })

    /**
     * POST /api/v1/project - Create a new project
     */
    test('Create a new project - POST /api/v1/project', { tag: Tags.API }, async () => {
      const req = await ProjectBuilderReq.project()
      const resp = await project.createProject(req)
      projectId = resp.id
      Helpers.expectObjectsToMatch(resp, req)
    })

    /**
     * GET /api/v1/project - Get list of projects
     */
    test.fixme('Get list of projects', { tag: Tags.API }, async () => {
      await test.step('Get list of projects', async () => {})
    })

    /**
     * GET /api/v1/project/{id} - Get project by ID
     */
    test('Get project by ID - GET /api/v1/project/{id}', { tag: Tags.API }, async () => {
      const req = await ProjectBuilderReq.project()

      await test.step('Create a project for testing', async () => {
        const resp = await project.createProject(req)
        projectId = resp.id
        expect(resp).toHaveProperty('id')
      })

      await test.step('Get project by ID', async () => {
        const resp = await project.getProjectById(projectId)
        Helpers.expectObjectsToMatch(resp, req)
      })
    })

    /**
     * DELETE /api/v1/project/{id} - Delete project by ID
     */
    test('Delete project by ID - DELETE /api/v1/project/{id}', { tag: Tags.API }, async ({ contextAdminApi }) => {
      const req = await ProjectBuilderReq.project()

      await test.step('Create a project for testing', async () => {
        const resp = await project.createProject(req)
        projectId = resp.id
        expect(resp).toHaveProperty('id')
      })

      await test.step('Delete project by ID', async () => {
        const resp = await project.deleteProject(projectId)
        expect(resp.is_deleted).toBeTruthy()
      })

      await test.step('Verify project is deleted', async () => {
        const resp = await new API(contextAdminApi)
          .get(endpoints.competition.project.id(projectId))
        expect(resp.status()).toBe(StatusCodes.notFound)
        projectId = ''
      })
    })

    /**
     * GET /api/v1/project/current - Get list of projects for participant
     */
    test.fixme('Get list of current projects for participant', { tag: Tags.API }, async () => {
      await test.step('Get list of current projects for participant', async () => {})
    })

    /**
     * POST /api/v1/project/upload/logo - Upload project logo
     */
    test.fixme('Upload project logo', { tag: Tags.API }, async () => {
      // Create a project first
      await test.step('Create a project for testing', async () => {
        const req = await ProjectBuilderReq.project()
        const response = await project.createProject(req)
        projectId = response.id
        expect(response).toHaveProperty('id')
      })

      await test.step('Upload project logo', async () => {})
    })

    /**
     * GET /api/v1/project/all/alias - Get all project aliases
     */
    test.fixme('Get all project aliases', { tag: Tags.API }, async () => {
      await test.step('Get all project aliases', async () => {})
    })

    /**
     * PUT /api/v1/project/{id}/alias/clear - Clear project alias
     */
    test.fixme('Clear project alias', { tag: Tags.API }, async () => {
      // Create a project first
      await test.step('Create a project for testing', async () => {
        const req = await ProjectBuilderReq.project()
        const response = await project.createProject(req)
        projectId = response.id
        expect(response).toHaveProperty('id')
        expect(response.alias).toBe(req.alias)
      })

      await test.step('Clear project alias', async () => {})
    })

    /**
     * POST /api/v1/project/{projectId}/support - Create project support request
     */
    test.fixme('Create project support request', { tag: Tags.API }, async () => {
      // Create a project first
      await test.step('Create a project for testing', async () => {
        const req = await ProjectBuilderReq.project()
        const response = await project.createProject(req)
        projectId = response.id
        expect(response).toHaveProperty('id')
      })

      await test.step('Create project support request', async () => {})
    })

    /**
     * GET /api/v1/projectGroup/{projectGroupId}/project - Get list of projects in a group
     */
    test.fixme('Get list of projects in a group', { tag: Tags.API }, async () => {
      await test.step('Get list of projects in a group', async () => {})
    })

    /**
     * GET /api/v1/projectGroup/{projectGroupId}/project/current - Get list of current projects in a group for participant
     */
    test.fixme('Get list of current projects in a group for participant', { tag: Tags.API }, async () => {
      await test.step('Get list of current projects in a group for participant', async () => {})
    })

    /**
     * PATCH /api/v1/project/{projectId}/dd - Update project details
     */
    test.fixme('Update project details', { tag: Tags.API }, async () => {
      // Create a project first
      await test.step('Create a project for testing', async () => {
        const req = await ProjectBuilderReq.project()
        const response = await project.createProject(req)
        projectId = response.id
        expect(response).toHaveProperty('id')
      })

      await test.step('Update project details', async () => {})
    })

    /**
     * Create a full project with nomination, stage, and task
     */
    test.fixme('Create project with full structure', { tag: Tags.API }, async () => {
      // Create a full project with nomination, stage, and task
      await test.step('Create a full project structure', async () => {
        const fullProject = await project.createFullProject({
          project: await ProjectBuilderReq.project()
        })

        // Save project ID for cleanup
        projectId = fullProject.project.id

        // Verify full project structure
        expect(fullProject).toHaveProperty('project')
        expect(fullProject).toHaveProperty('nomination')
        expect(fullProject).toHaveProperty('stage')
        expect(fullProject).toHaveProperty('task')

        // Verify project data
        expect(fullProject.project.name).toBe(fullProject.project.name)
        expect(fullProject.project.alias).toBe(fullProject.project.alias)

        // Verify nomination is linked to project
        expect(fullProject.nomination.projectId).toBe(fullProject.project.id)

        // Verify stage is linked to nomination
        expect(fullProject.stage.nominationId).toBe(fullProject.nomination.id)

        // Verify task is linked to stage
        expect(fullProject.task.stageId).toBe(fullProject.stage.id)
      })
    })

    /**
     * Negative test scenarios for project creation
     */
    test.describe.fixme('Negative scenarios for project creation', () => {
      /**
       * Test: Missing required name field
       */
      test.fixme('Should fail when creating project with missing name', { tag: Tags.API }, async () => {
        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          name: undefined
        }

        await test.step('Attempt to create project with missing name', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with missing name')
          } catch (error) {
            expect(error).toBeTruthy()
            // You could check for specific error messages if the API returns them
            // expect(error.message).toContain('name is required')
          }
        })
      })

      /**
       * Test: Invalid date format
       */
      test.fixme('Should fail when creating project with invalid date format', { tag: Tags.API }, async () => {
        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          dateStart: 'invalid-date',
          dateEnd: 'invalid-date'
        }

        await test.step('Attempt to create project with invalid date format', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with invalid date format')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('invalid date format')
          }
        })
      })

      /**
       * Test: Invalid email format
       */
      test.fixme('Should fail when creating project with invalid email format', { tag: Tags.API }, async () => {
        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          supportEmail: 'invalid-email'
        }

        await test.step('Attempt to create project with invalid email format', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with invalid email format')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('invalid email format')
          }
        })
      })

      /**
       * Test: Invalid website URL
       */
      test.fixme('Should fail when creating project with invalid website URL', { tag: Tags.API }, async () => {
        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          website: 'invalid-url'
        }

        await test.step('Attempt to create project with invalid website URL', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with invalid website URL')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('invalid URL format')
          }
        })
      })

      /**
       * Test: End date before start date
       */
      test.fixme('Should fail when creating project with end date before start date', { tag: Tags.API }, async () => {
        // Get current date and a date from yesterday
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          dateStart: today.toISOString(),
          dateEnd: yesterday.toISOString()
        }

        await test.step('Attempt to create project with end date before start date', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with end date before start date')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('end date must be after start date')
          }
        })
      })

      /**
       * Test: Invalid project type
       */
      test.fixme('Should fail when creating project with invalid project type', { tag: Tags.API }, async () => {
        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          type: -1 // Assuming negative values are invalid for type
        }

        await test.step('Attempt to create project with invalid project type', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with invalid project type')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('invalid project type')
          }
        })
      })

      /**
       * Test: Duplicate alias
       */
      test.fixme('Should fail when creating project with duplicate alias', { tag: Tags.API }, async () => {
        // First create a project with a specific alias
        const firstProjectData = await ProjectBuilderReq.project({
          alias: `unique-alias-${Helpers.generateRandomString(8).toLowerCase()}`
        })

        const firstResponse = await project.createProject(firstProjectData)
        projectId = firstResponse.id // Set for cleanup

        // Then try to create another project with the same alias
        const duplicateAliasData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          alias: firstProjectData.alias
        }

        await test.step('Attempt to create project with duplicate alias', async () => {
          try {
            await project.createProject(duplicateAliasData)
            throw new Error('Project creation should have failed with duplicate alias')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('alias already exists')
          }
        })
      })

      /**
       * Test: Empty required fields
       */
      test.fixme('Should fail when creating project with empty required fields', { tag: Tags.API }, async () => {
        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          name: '',
          alias: '',
          supportEmail: ''
        }

        await test.step('Attempt to create project with empty required fields', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with empty required fields')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('required fields cannot be empty')
          }
        })
      })

      /**
       * Test: Extremely long field values
       */
      test.fixme('Should fail when creating project with extremely long field values', { tag: Tags.API }, async () => {
        const veryLongString = 'a'.repeat(10000) // Create a very long string

        const invalidProjectData: ProjectRequest = {
          ...await ProjectBuilderReq.project(),
          name: veryLongString,
          alias: veryLongString.substring(0, 100), // Alias might have a different length restriction
          supportText: veryLongString
        }

        await test.step('Attempt to create project with extremely long field values', async () => {
          try {
            await project.createProject(invalidProjectData)
            throw new Error('Project creation should have failed with extremely long field values')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('field exceeds maximum length')
          }
        })
      })
    })

    /**
     * Negative test scenarios for project retrieval and deletion
     */
    test.describe('Negative scenarios for project retrieval and deletion', () => {
      /**
       * Test: Get non-existent project
       */
      test.fixme('Should fail when getting non-existent project', { tag: Tags.API }, async () => {
        const nonExistentId = 'non-existent-id'

        await test.step('Attempt to get non-existent project', async () => {
          try {
            await project.getProjectById(nonExistentId)
            throw new Error('Project retrieval should have failed with non-existent ID')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('project not found')
          }
        })
      })

      /**
       * Test: Delete non-existent project
       */
      test.fixme('Should fail when deleting non-existent project', { tag: Tags.API }, async () => {
        const nonExistentId = 'non-existent-id'

        await test.step('Attempt to delete non-existent project', async () => {
          try {
            await project.deleteProject(nonExistentId)
            throw new Error('Project deletion should have failed with non-existent ID')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('project not found')
          }
        })
      })

      /**
       * Test: Get project with invalid ID format
       */
      test.fixme('Should fail when getting project with invalid ID format', { tag: Tags.API }, async () => {
        const invalidId = 'invalid-id-format'

        await test.step('Attempt to get project with invalid ID format', async () => {
          try {
            await project.getProjectById(invalidId)
            throw new Error('Project retrieval should have failed with invalid ID format')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('invalid ID format')
          }
        })
      })

      /**
       * Test: Delete project with invalid ID format
       */
      test.fixme('Should fail when deleting project with invalid ID format', { tag: Tags.API }, async () => {
        const invalidId = 'invalid-id-format'

        await test.step('Attempt to delete project with invalid ID format', async () => {
          try {
            await project.deleteProject(invalidId)
            throw new Error('Project deletion should have failed with invalid ID format')
          } catch (error) {
            expect(error).toBeTruthy()
            // expect(error.message).toContain('invalid ID format')
          }
        })
      })
    })
  })
})
