const genAccessToken = (client) => {
    const accessToken = client.createAccessToken();
    return accessToken
}

const genRefreshToken = client => {
    const refreshToken = client.createRefreshToken();
    return refreshToken
}

module.exports = {
    genAccessToken, genRefreshToken
}