@nodes @suite
Feature: Node-Level Validation Suite
  
  # This feature validates all major node types using a SINGLE agent workflow.
  # Strategy: One-shot creation, followed by multiple targeted queries.

  Background:
    Given I open QI Studio workflow app
    And I log in to QI Studio using credentials from env
    And I configure domain if domain configuration dialog appears

  @node_suite_run
  Scenario: Validate all Node Types in a Single Workflow
    # STEP 1: Create the Master Agent once
    Given I create a JSON agent named "Master Node Suite" with description "Production-grade node testing" using "bdd/data/nodes/suite.json"
    And I run the agent workflow
    
    # STEP 2: Verify LLM Node
    Then the agent should correctly answer the query "Test LLM Node" with these rules:
      | Rule           | Value                               |
      | minLength      | 20                                  |
      | keywords       | llm, prompt, result                 |
      | expectedIntent | The agent processes an LLM prompt    |

    # STEP 3: Verify Rule Node
    Then the agent should correctly answer the query "Trigger Rule Branch" with these rules:
      | Rule           | Value                               |
      | keywords       | rule, branch, condition             |
      | expectedIntent | The agent follows conditional logic  |

    # STEP 4: Verify System Tools
    Then the agent should correctly answer the query "Invoke System Tool" with these rules:
      | Rule           | Value                               |
      | keywords       | system, tool, execution             |
      | expectedIntent | The agent calls a built-in tool      |

    # STEP 5: Verify Shared Tools
    Then the agent should correctly answer the query "Use Shared Tool" with these rules:
      | Rule           | Value                               |
      | keywords       | shared, tool, resolved              |
      | expectedIntent | The agent resolves a shared tool     |

    # STEP 6: Verify MCP Tools
    Then the agent should correctly answer the query "Call MCP Tool" with these rules:
      | Rule           | Value                               |
      | keywords       | mcp, handshake, protocol            |
      | expectedIntent | The agent executes an MCP tool call |
