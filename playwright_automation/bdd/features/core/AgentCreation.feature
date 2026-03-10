@agent_creation
Feature: Agent Creation Flow

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @agent_creation @smoke
  Scenario: Create a Basic Agent
    When I navigate to Agentic Orchestrations
    And I click to Create a new agent workflow
    And I wait for the properties panel to load
    And I set the agent name to "Basic Agent"
    And I set the agent description to "Created via UI test"
    And I close the properties panel
    And I save the properties panel
    Then the orchestration canvas should be visible
