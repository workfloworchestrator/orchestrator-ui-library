function create_application_secret() {
    # Print variable names to console
    echo "Secret for project $APP_SHORT"
    env | grep "K8S_$APP_SHORT\_" | cut -d = -f 1

    # Write variables to file
    env | sed -n "s/^K8S_$APP_SHORT\_\(.*\)$/\1/p" > k8s_prefixed_variables
    echo "OAUTH2_RESOURCE_SERVER_SECRET=$K8S_GROUP_OAUTH2_RESOURCE_SERVER_SECRET" \
         >> k8s_prefixed_variables

    # Create secret from file
    kubectl create secret \
            -n "$OKTETO_NAMESPACE" generic "$APP_SECRET" \
            --from-env-file k8s_prefixed_variables -o yaml --dry-run=client |
        kubectl replace -n "$OKTETO_NAMESPACE" --force -f -

    # Where do we use this?
    export APPLICATION_SECRET_CHECKSUM=$(cat k8s_prefixed_variables | sha256sum | cut -d ' ' -f 1)

    rm k8s_prefixed_variables
}

function prepare_helm() {
    helm repo update
    helm dependency update charts/orchestrator-ui
}

# The first argument refers to the function
# Optionally we can pass two more arguments to the called function
$1 $2 $3
