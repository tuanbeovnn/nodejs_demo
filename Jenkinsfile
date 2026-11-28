
pipeline {
    agent {
        label 'jenkins-slave'
    }

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '5'))
    }

    environment {
        AWS_REGION = 'eu-north-1'
        AWS_ACCOUNT_ID = '983723683278'
        ECR_REPOSITORY = 'nodejs-demo'
        EKS_CLUSTER = 'nodejs-backend'
        K8S_NAMESPACE = 'demo'
        APP_NAME = 'nodejs-demo'
        ECR_REGISTRY = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
    }

    stages {
        
stage('Checkout') {
    steps {
        checkout scm

        script {
            def gitCommit = sh(
                script: 'git rev-parse --short=8 HEAD',
                returnStdout: true
            ).trim()

            env.IMAGE_TAG = "${env.BUILD_NUMBER}-${gitCommit}"
            env.IMAGE_URI = "${env.ECR_REGISTRY}/${env.ECR_REPOSITORY}:${env.IMAGE_TAG}"

            echo "Git Commit: ${gitCommit}"
            echo "Image Tag: ${env.IMAGE_TAG}"
            echo "Image URI: ${env.IMAGE_URI}"
        }
    }
}


        stage('Unit Tests') {
            steps {
                sh '''
                    docker run --rm \
                        -v "$WORKSPACE":/app \
                        -w /app \
                        node:24-alpine npm test
                '''
            }
        }

        stage('Docker Build') {
            steps {
                sh '''
                    docker build -t "$IMAGE_URI" .
                '''
            }
        }

        stage('Push to ECR') {
            steps {
                sh '''
                    aws ecr get-login-password \
                        --region "$AWS_REGION" |
                    docker login \
                        --username AWS \
                        --password-stdin "$ECR_REGISTRY"

                    docker push "$IMAGE_URI"
                '''
            }
        }

        stage('Deploy to EKS') {
            steps {
                sh '''
                    aws eks update-kubeconfig \
                        --region "$AWS_REGION" \
                        --name "$EKS_CLUSTER"

                    kubectl apply -f k8s/namespace.yaml

                    kubectl set image --local \
                        -f k8s/deployment.yaml \
                        "$APP_NAME=$IMAGE_URI" \
                        -o yaml > rendered-deployment.yaml

                    kubectl apply -f rendered-deployment.yaml
                    kubectl apply -f k8s/service.yaml
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    kubectl rollout status \
                        deployment/"$APP_NAME" \
                        -n "$K8S_NAMESPACE" \
                        --timeout=180s

                    kubectl get pods -n "$K8S_NAMESPACE"
                    kubectl get service -n "$K8S_NAMESPACE"
                '''
            }
        }
    }

    post {
        success {
            echo 'Deployment completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }

        always {
            sh '''
                if [ -n "${IMAGE_URI:-}" ]; then
                    docker rmi "$IMAGE_URI" || true
                fi

                docker logout "$ECR_REGISTRY" || true
                rm -f rendered-deployment.yaml
            '''
        }
    }
}
