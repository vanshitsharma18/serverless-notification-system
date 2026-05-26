terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# DynamoDB Table for Broadcast Messages
resource "aws_dynamodb_table" "broadcast_messages" {
  name           = var.dynamodb_table_name
  billing_mode   = var.dynamodb_billing_mode
  hash_key       = var.dynamodb_partition_key

  attribute {
    name = var.dynamodb_partition_key
    type = "S"
  }

  ttl {
    attribute_name = "ExpirationTime"
    enabled        = var.enable_ttl
  }

  tags = {
    Name        = var.dynamodb_table_name
    Environment = var.environment
    Project     = var.project_name
  }
}

# SNS Topic for Notifications
resource "aws_sns_topic" "university_broadcasts" {
  name              = var.sns_topic_name
  display_name      = "University Broadcast Notifications"
  kms_master_key_id = var.enable_encryption ? "alias/aws/sns" : null

  tags = {
    Name        = var.sns_topic_name
    Environment = var.environment
    Project     = var.project_name
  }
}

# IAM Role for Lambda
resource "aws_iam_role" "lambda_role" {
  name = "${var.lambda_function_name}-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })

  tags = {
    Name        = "${var.lambda_function_name}-role"
    Environment = var.environment
    Project     = var.project_name
  }
}

# IAM Policy for Lambda (Least Privilege)
resource "aws_iam_role_policy" "lambda_policy" {
  name   = "${var.lambda_function_name}-policy"
  role   = aws_iam_role.lambda_role.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "arn:aws:logs:${var.aws_region}:${data.aws_caller_identity.current.account_id}:log-group:/aws/lambda/${var.lambda_function_name}:*"
      },
      {
        Effect = "Allow"
        Action = [
          "sns:Publish"
        ]
        Resource = aws_sns_topic.university_broadcasts.arn
      },
      {
        Effect = "Allow"
        Action = [
          "dynamodb:PutItem"
        ]
        Resource = aws_dynamodb_table.broadcast_messages.arn
      }
    ]
  })
}

# Data source to get current AWS account ID
data "aws_caller_identity" "current" {}

# Lambda Function
resource "aws_lambda_function" "broadcast_function" {
  filename         = "lambda_function.zip"
  function_name    = var.lambda_function_name
  role             = aws_iam_role.lambda_role.arn
  handler          = "lambda_fn.lambda_handler"
  runtime          = var.lambda_runtime
  source_code_hash = filebase64sha256("lambda_function.zip")
  timeout          = var.lambda_timeout
  memory_size      = var.lambda_memory_size

  environment {
    variables = {
      SNS_TOPIC_ARN         = aws_sns_topic.university_broadcasts.arn
      DYNAMODB_TABLE_NAME   = aws_dynamodb_table.broadcast_messages.name
    }
  }

  tags = {
    Name        = var.lambda_function_name
    Environment = var.environment
    Project     = var.project_name
  }

  depends_on = [
    aws_iam_role_policy.lambda_policy
  ]
}

# API Gateway HTTP API
resource "aws_apigatewayv2_api" "http_api" {
  name          = "${var.project_name}-api"
  protocol_type = "HTTP"
  description   = "HTTP API for University Notification Broadcast System"

  cors_configuration {
    allow_origins = var.cors_allowed_origins
    allow_methods = ["POST", "OPTIONS"]
    allow_headers = ["Content-Type", "Authorization"]
    max_age       = 300
  }

  tags = {
    Name        = "${var.project_name}-api"
    Environment = var.environment
    Project     = var.project_name
  }
}

# API Gateway Integration with Lambda
resource "aws_apigatewayv2_integration" "lambda_integration" {
  api_id             = aws_apigatewayv2_api.http_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  payload_format_version = "2.0"
  target_arn         = aws_lambda_function.broadcast_function.arn
}

# API Gateway Route for POST /broadcast
resource "aws_apigatewayv2_route" "broadcast_route" {
  api_id             = aws_apigatewayv2_api.http_api.id
  route_key          = "POST /broadcast"
  target             = "integrations/${aws_apigatewayv2_integration.lambda_integration.id}"
  authorization_type = var.api_authorization_type
}

# API Gateway Stage
resource "aws_apigatewayv2_stage" "api_stage" {
  api_id          = aws_apigatewayv2_api.http_api.id
  name            = var.api_stage_name
  auto_deploy     = true
  description     = "Production stage for University Notification API"

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_gateway_logs.arn
    format          = "$context.requestId $context.error.message $context.error.messageString"
  }

  tags = {
    Name        = "${var.project_name}-stage"
    Environment = var.environment
    Project     = var.project_name
  }

  depends_on = [
    aws_cloudwatch_log_group.api_gateway_logs
  ]
}

# Lambda Permission for API Gateway to invoke
resource "aws_lambda_permission" "api_gateway_invoke" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.broadcast_function.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http_api.execution_arn}/*/*"
}

# CloudWatch Log Group for API Gateway
resource "aws_cloudwatch_log_group" "api_gateway_logs" {
  name              = "/aws/apigateway/${var.project_name}"
  retention_in_days = var.log_retention_days

  tags = {
    Name        = "${var.project_name}-api-logs"
    Environment = var.environment
    Project     = var.project_name
  }
}

# CloudWatch Log Group for Lambda
resource "aws_cloudwatch_log_group" "lambda_logs" {
  name              = "/aws/lambda/${var.lambda_function_name}"
  retention_in_days = var.log_retention_days

  tags = {
    Name        = "${var.lambda_function_name}-logs"
    Environment = var.environment
    Project     = var.project_name
  }
}
