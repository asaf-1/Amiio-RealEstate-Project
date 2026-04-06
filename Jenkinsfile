pipeline {
  agent any

  environment {
    IMAGE_NAME = 'portfolio-qa-lab'
    IMAGE_TAG = "${BUILD_NUMBER}"
    CONTAINER_NAME = "portfolio-qa-lab-smoke-${BUILD_NUMBER}"
  }

  stages {
    stage('Syntax Check') {
      steps {
        sh 'node --check server.js'
        sh 'node --check public/app.js'
      }
    }

    stage('Tests') {
      steps {
        sh 'node --test --test-isolation=none'
      }
    }

    stage('Docker Build') {
      steps {
        sh 'docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .'
      }
    }

    stage('Smoke Test') {
      steps {
        sh '''
          set -eu
          docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
          docker run -d --name "${CONTAINER_NAME}" -p 3000:3000 "${IMAGE_NAME}:${IMAGE_TAG}"

          cleanup() {
            docker logs "${CONTAINER_NAME}" >/dev/null 2>&1 || true
            docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
          }
          trap cleanup EXIT

          for attempt in $(seq 1 20); do
            if curl -fsS http://127.0.0.1:3000/healthz >/dev/null; then
              break
            fi
            sleep 1
          done

          curl -fsS http://127.0.0.1:3000/healthz
          curl -fsS http://127.0.0.1:3000/api/app >/dev/null
        '''
      }
    }
  }

  post {
    always {
      sh 'docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true'
    }
  }
}
