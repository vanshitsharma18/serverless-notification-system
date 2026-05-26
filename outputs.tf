output "api_gateway_invoke_url" {
  description = "API Gateway invoke URL for the broadcast endpoint"
  value       = "${aws_apigatewayv2_stage.api_stage.invoke_url}/broadcast"
}

output "api_gateway_api_id" {
  description = "API Gateway API ID"
  value       = aws_apigatewayv2_api.http_api.id
}

output "lambda_function_name" {
  description = "Name of the Lambda function"
  value       = aws_lambda_function.broadcast_function.function_name
}

output "lambda_function_arn" {
  description = "ARN of the Lambda function"
  value       = aws_lambda_function.broadcast_function.arn
}

output "sns_topic_arn" {
  description = "ARN of the SNS topic for broadcasts"
  value       = aws_sns_topic.university_broadcasts.arn
}

output "sns_topic_name" {
  description = "Name of the SNS topic"
  value       = aws_sns_topic.university_broadcasts.name
}

output "dynamodb_table_name" {
  description = "Name of the DynamoDB table"
  value       = aws_dynamodb_table.broadcast_messages.name
}

output "dynamodb_table_arn" {
  description = "ARN of the DynamoDB table"
  value       = aws_dynamodb_table.broadcast_messages.arn
}

output "api_gateway_logs" {
  description = "CloudWatch log group for API Gateway"
  value       = aws_cloudwatch_log_group.api_gateway_logs.name
}

output "lambda_logs" {
  description = "CloudWatch log group for Lambda"
  value       = aws_cloudwatch_log_group.lambda_logs.name
}

output "lambda_iam_role_arn" {
  description = "ARN of the IAM role for Lambda"
  value       = aws_iam_role.lambda_role.arn
}

output "aws_account_id" {
  description = "AWS Account ID"
  value       = data.aws_caller_identity.current.account_id
}

output "aws_region" {
  description = "AWS Region"
  value       = var.aws_region
}
