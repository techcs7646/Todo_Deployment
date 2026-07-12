pipeline {
  agent any

  environment {
    DOCKERHUB_CREDS = credentials('dockerhub-creds')          // Username/Password credential
    DOCKER_NAMESPACE = "yourdockerhub"                          // change to your Docker Hub username
    BACKEND_IMAGE = "${DOCKER_NAMESPACE}/task-manager-backend"
    FRONTEND_IMAGE = "${DOCKER_NAMESPACE}/task-manager-frontend"
    IMAGE_TAG = "${env.BUILD_NUMBER}-${GIT_COMMIT.take(7)}"
  }

  options {
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }

  stages {

    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install & Test - Backend') {
      steps {
        dir('backend') {
          sh 'npm ci'
          sh 'npm run lint || true'
          sh 'npm test'
          sh 'npm run build'   // fail fast if TypeScript doesn't compile
        }
      }
    }

    stage('Install & Test - Frontend') {
      steps {
        dir('frontend') {
          sh 'npm ci'
          sh 'npm run lint || true'
        }
      }
    }

    stage('Build Docker Images') {
      parallel {
        stage('Backend Image') {
          steps {
            dir('backend') {
              sh "docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} -t ${BACKEND_IMAGE}:latest ."
            }
          }
        }
        stage('Frontend Image') {
          steps {
            dir('frontend') {
              withCredentials([
                string(credentialsId: 'next-public-api-base-url', variable: 'API_BASE_URL')
              ]) {
                sh """
                  docker build \
                    --build-arg NEXT_PUBLIC_API_BASE_URL=$API_BASE_URL \
                    -t ${FRONTEND_IMAGE}:${IMAGE_TAG} \
                    -t ${FRONTEND_IMAGE}:latest .
                """
              }
            }
          }
        }
      }
    }

    stage('Scan Images') {
      steps {
        sh "docker run --rm aquasec/trivy image --exit-code 0 --severity HIGH,CRITICAL ${BACKEND_IMAGE}:${IMAGE_TAG}"
        sh "docker run --rm aquasec/trivy image --exit-code 0 --severity HIGH,CRITICAL ${FRONTEND_IMAGE}:${IMAGE_TAG}"
      }
    }

    stage('Push to Docker Hub') {
      steps {
        sh 'echo $DOCKERHUB_CREDS_PSW | docker login -u $DOCKERHUB_CREDS_USR --password-stdin'
        sh "docker push ${BACKEND_IMAGE}:${IMAGE_TAG}"
        sh "docker push ${BACKEND_IMAGE}:latest"
        sh "docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}"
        sh "docker push ${FRONTEND_IMAGE}:latest"
      }
    }

    stage('Cleanup') {
      steps {
        sh 'docker image prune -f'
        sh 'docker logout'
      }
    }
  }

  post {
    success {
      echo "Build & push succeeded: ${IMAGE_TAG}"
    }
    failure {
      echo "Build failed - check the stage logs above."
    }
    always {
      cleanWs()
    }
  }
}
