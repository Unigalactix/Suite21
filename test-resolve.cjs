try {
    console.log('Resolving react-router-dom...');
    console.log(require.resolve('react-router-dom'));
    console.log('Success!');
} catch (e) {
    console.error('FAILED to resolve:', e.message);
}
