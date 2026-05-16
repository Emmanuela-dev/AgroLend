import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Title, Paragraph, Button, List, Chip, IconButton } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  status: 'uploaded' | 'verified' | 'rejected';
}

export default function DocumentUploadScreen() {
  const { loanId } = useLocalSearchParams();
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Farm_Ownership_Certificate.pdf',
      type: 'ownership',
      size: 245760,
      uploadDate: '2024-01-15',
      status: 'verified'
    },
    {
      id: '2',
      name: 'Income_Statement_2023.pdf',
      type: 'financial',
      size: 189440,
      uploadDate: '2024-01-15',
      status: 'uploaded'
    }
  ]);

  const requiredDocuments = [
    {
      type: 'identity',
      title: 'Identity Proof',
      description: 'Government issued ID (Driver\'s License, Passport, etc.)',
      required: true
    },
    {
      type: 'ownership',
      title: 'Farm Ownership Certificate',
      description: 'Proof of farm ownership or lease agreement',
      required: true
    },
    {
      type: 'financial',
      title: 'Financial Statements',
      description: 'Income statements, tax returns, bank statements',
      required: true
    },
    {
      type: 'insurance',
      title: 'Crop Insurance',
      description: 'Crop insurance policy documents',
      required: false
    },
    {
      type: 'collateral',
      title: 'Collateral Documents',
      description: 'Equipment titles, property deeds, etc.',
      required: false
    }
  ];

  const pickDocument = async (documentType: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        const newDocument: Document = {
          id: Date.now().toString(),
          name: file.name,
          type: documentType,
          size: file.size || 0,
          uploadDate: new Date().toISOString().split('T')[0],
          status: 'uploaded'
        };

        setDocuments(prev => [...prev, newDocument]);
        Alert.alert('Success', 'Document uploaded successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload document. Please try again.');
    }
  };

  const removeDocument = (documentId: string) => {
    Alert.alert(
      'Remove Document',
      'Are you sure you want to remove this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setDocuments(prev => prev.filter(doc => doc.id !== documentId));
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return '#4caf50';
      case 'uploaded': return '#ff9800';
      case 'rejected': return '#f44336';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return 'check-circle';
      case 'uploaded': return 'clock';
      case 'rejected': return 'close-circle';
      default: return 'help-circle';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getDocumentsByType = (type: string) => {
    return documents.filter(doc => doc.type === type);
  };

  const isDocumentTypeComplete = (type: string, required: boolean) => {
    const docs = getDocumentsByType(type);
    if (!required && docs.length === 0) return true;
    return docs.some(doc => doc.status === 'verified' || doc.status === 'uploaded');
  };

  const getCompletionPercentage = () => {
    const requiredDocs = requiredDocuments.filter(doc => doc.required);
    const completedRequired = requiredDocs.filter(doc => 
      isDocumentTypeComplete(doc.type, doc.required)
    ).length;
    return Math.round((completedRequired / requiredDocs.length) * 100);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Progress Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Document Upload Progress</Title>
            <Paragraph>Loan Application: {loanId}</Paragraph>
            <Paragraph style={styles.progress}>
              Completion: {getCompletionPercentage()}%
            </Paragraph>
          </Card.Content>
        </Card>

        {/* Required Documents */}
        {requiredDocuments.map((docType) => {
          const userDocs = getDocumentsByType(docType.type);
          const isComplete = isDocumentTypeComplete(docType.type, docType.required);

          return (
            <Card key={docType.type} style={styles.card}>
              <Card.Content>
                <View style={styles.documentHeader}>
                  <View style={styles.documentInfo}>
                    <Title style={styles.documentTitle}>
                      {docType.title}
                      {docType.required && <Title style={styles.required}> *</Title>}
                    </Title>
                    <Paragraph>{docType.description}</Paragraph>
                  </View>
                  {isComplete && (
                    <IconButton
                      icon="check-circle"
                      iconColor="#4caf50"
                      size={24}
                    />
                  )}
                </View>

                {/* Uploaded Documents */}
                {userDocs.map((doc) => (
                  <View key={doc.id} style={styles.documentItem}>
                    <List.Item
                      title={doc.name}
                      description={`${formatFileSize(doc.size)} • ${new Date(doc.uploadDate).toLocaleDateString()}`}
                      left={() => (
                        <IconButton
                          icon={getStatusIcon(doc.status)}
                          iconColor={getStatusColor(doc.status)}
                        />
                      )}
                      right={() => (
                        <View style={styles.documentActions}>
                          <Chip
                            mode="outlined"
                            textStyle={{ color: getStatusColor(doc.status) }}
                            style={{ borderColor: getStatusColor(doc.status) }}
                          >
                            {doc.status.toUpperCase()}
                          </Chip>
                          <IconButton
                            icon="delete"
                            iconColor="#f44336"
                            onPress={() => removeDocument(doc.id)}
                          />
                        </View>
                      )}
                    />
                  </View>
                ))}

                {/* Upload Button */}
                <Button
                  mode="outlined"
                  onPress={() => pickDocument(docType.type)}
                  style={styles.uploadButton}
                  icon="upload"
                >
                  Upload {docType.title}
                </Button>
              </Card.Content>
            </Card>
          );
        })}

        {/* Instructions */}
        <Card style={styles.card}>
          <Card.Content>
            <Title>Upload Instructions</Title>
            <Paragraph style={styles.instruction}>
              • Accepted formats: PDF, JPG, PNG
            </Paragraph>
            <Paragraph style={styles.instruction}>
              • Maximum file size: 10MB per document
            </Paragraph>
            <Paragraph style={styles.instruction}>
              • Ensure documents are clear and readable
            </Paragraph>
            <Paragraph style={styles.instruction}>
              • Required documents marked with * are mandatory
            </Paragraph>
            <Paragraph style={styles.instruction}>
              • Documents will be verified within 24-48 hours
            </Paragraph>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Submit Button */}
      {getCompletionPercentage() === 100 && (
        <View style={styles.submitContainer}>
          <Button
            mode="contained"
            onPress={() => Alert.alert('Success', 'All required documents have been uploaded!')}
            style={styles.submitButton}
          >
            Complete Document Submission
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  card: {
    margin: 16,
    marginBottom: 8,
  },
  progress: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginTop: 8,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 18,
  },
  required: {
    color: '#f44336',
  },
  documentItem: {
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  documentActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButton: {
    marginTop: 12,
  },
  instruction: {
    marginBottom: 4,
  },
  submitContainer: {
    padding: 16,
    backgroundColor: '#fff',
    elevation: 4,
  },
  submitButton: {
    backgroundColor: '#2e7d32',
    paddingVertical: 8,
  },
});