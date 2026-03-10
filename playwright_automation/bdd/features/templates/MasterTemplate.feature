@unified_template
Feature: Master Unified Template

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @template_demo
  Scenario: Create and Validate a Generic Agent
    # STEP 1: Unified Agent Creation (using a JSON blueprint)
    Given I create a JSON agent named "Unified Demo Agent" with description "Production template test" using "bdd/data/core/agent creation.json"
    And I run the agent workflow
    
    # STEP 2: Unified Multi-Layer Validation
    Then the agent should correctly answer the query "What can you do?" with these rules:
      | Rule           | Value                                   |
      | minLength      | 20                                      |
      | keywords       | help, assistant, task                   |
      | minKeywords    | 1                                       |
      | expectedIntent | The agent describes its capabilities    |
