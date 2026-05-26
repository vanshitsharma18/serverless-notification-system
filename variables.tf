variable "aws_region" {
  type        = string
  description = "AWS region for resource deployment"
  default     = "us-east-1"
}

variable "environment" {
  type        = string
  description = "Environment name (e.g., dev, staging, prod)"
  default     = "prod"
}

variable "project_name" {
  type        = string
  description = "Project name used for resource naming"
  default     = "university-broadcast"
}

# DynamoDB Variables
variable "dynamodb_table_name" {
  type        = string
  description = "Name of the DynamoDB table for storing broadcast messages"
  default     = "BroadcastMessages"
}

variable "dynamodb_partition_key" {
  type        = string
  description = "Partition key for DynamoDB table"
  default     = "MessageID"
}

variable "dynamodb_billing_mode" {
  type        = string
  description = "Billing mode for DynamoDB table (PAY_PER_REQUEST or PROVISIONED)"
  default     = "PAY_PER_REQUEST"

  validation {
    condition     = contains(["PAY_PER_REQUEST", "PROVISIONED"], var.dynamodb_billing_mode)
    error_message = "Billing mode must be either PAY_PER_REQUEST or PROVISIONED."
  }
}

variable "enable_ttl" {
  type        = bool
  description = "Enable TTL on DynamoDB table for automatic message expiration"
  default     = false
}

# SNS Variables
variable "sns_topic_name" {
  type        = string
  description = "Name of the SNS topic for broadcasts"
  default     = "university-broadcasts"
}

variable "enable_encryption" {
  type        = bool
  description = "Enable encryption for SNS topic"
  default     = false
}

# Lambda Variables
variable "lambda_function_name" {
  type        = string
  description = "Name of the Lambda function"
  default     = "broadcast-lambda"
}

variable "lambda_runtime" {
  type        = string
  description = "Python runtime version for Lambda"
  default     = "python3.11"

  validation {
    condition     = contains(["python3.9", "python3.10", "python3.11", "python3.12"], var.lambda_runtime)
    error_message = "Lambda runtime must be python3.9, python3.10, python3.11, or python3.12."
  }
}

variable "lambda_timeout" {
  type        = number
  description = "Lambda function timeout in seconds"
  default     = 30

  validation {
    condition     = var.lambda_timeout > 0 && var.lambda_timeout <= 900
    error_message = "Lambda timeout must be between 1 and 900 seconds."
  }
}

variable "lambda_memory_size" {
  type        = number
  description = "Lambda function memory in MB"
  default     = 256

  validation {
    condition     = contains([128, 256, 512, 1024, 2048, 3008, 4096, 5120, 6144, 7168, 8192, 9216, 10240], var.lambda_memory_size)
    error_message = "Lambda memory must be a valid value between 128 and 10240 MB."
  }
}

# API Gateway Variables
variable "api_stage_name" {
  type        = string
  description = "API Gateway stage name"
  default     = "prod"
}

variable "cors_allowed_origins" {
  type        = list(string)
  description = "CORS allowed origins for the API"
  default     = ["*"]
}

variable "api_authorization_type" {
  type        = string
  description = "Authorization type for API routes (NONE, AWS_IAM, CUSTOM, JWT)"
  default     = "NONE"

  validation {
    condition     = contains(["NONE", "AWS_IAM", "CUSTOM", "JWT"], var.api_authorization_type)
    error_message = "Authorization type must be NONE, AWS_IAM, CUSTOM, or JWT."
  }
}

# Logging Variables
variable "log_retention_days" {
  type        = number
  description = "CloudWatch log retention in days"
  default     = 7

  validation {
    condition     = contains([1, 3, 5, 7, 14, 30, 60, 90, 120, 150, 180, 365, 400, 545, 731, 1827, 3653], var.log_retention_days)
    error_message = "Log retention days must be a valid CloudWatch value."
  }
}
