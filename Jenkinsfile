pipeline {
    agent any

    triggers {
        githubPush()
    }

    options {
        timeout(time: 60, unit: 'MINUTES')
        timestamps()
        skipDefaultCheckout(false)
    }

    environment {
        CI = 'true'
    }

    stages {
        stage('Install dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Install Playwright browsers') {
            steps {
                sh '''
                    if [ "$(id -u)" -eq 0 ]; then
                        npx playwright install --with-deps chromium
                    elif command -v sudo >/dev/null 2>&1 && sudo -n true >/dev/null 2>&1; then
                        npx playwright install --with-deps chromium
                    else
                        echo "Jenkins agent has no passwordless sudo; installing browser only."
                        npx playwright install chromium
                    fi
                '''
            }
        }

        stage('Run Playwright tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'APP_URL', variable: 'APP_URL'),
                    string(credentialsId: 'USERNAME_LED', variable: 'USERNAME_LED'),
                    string(credentialsId: 'OTP', variable: 'OTP')
                ]) {
                    sh '''
                        test -n "$APP_URL" || { echo "Missing Jenkins credential: APP_URL" >&2; exit 1; }
                        test -n "$USERNAME_LED" || { echo "Missing Jenkins credential: USERNAME_LED" >&2; exit 1; }
                        test -n "$OTP" || { echo "Missing Jenkins credential: OTP" >&2; exit 1; }
                        npm run test:ci
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'npm run allure:ci || true'
            archiveArtifacts artifacts: 'playwright-report/**, allure-report/**, allure-results/**',
                allowEmptyArchive: true,
                fingerprint: false
            allure includeProperties: false,
                jdk: '',
                results: [[path: 'allure-results']]
        }
    }
}
